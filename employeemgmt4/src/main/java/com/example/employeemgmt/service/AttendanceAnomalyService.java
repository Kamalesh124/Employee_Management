package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.AttendanceAnomalyResponseDTO;
import com.example.employeemgmt.entity.Attendance;
import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AttendanceAnomalyService {

    private final AttendanceService attendanceService;
    private final EmployeeRepository employeeRepository;
    private final RestTemplate restTemplate;

    @Value("${ai.attendance.base-url}")
    private String aiServiceBaseUrl;

    public List<AttendanceAnomalyResponseDTO> analyzeAttendanceAnomalies(LocalDate startDate, LocalDate endDate) {
        log.info("Starting attendance anomaly analysis for period: {} to {}", startDate, endDate);

        // 1. Fetch attendance records
        List<Attendance> attendanceRecords = attendanceService.getAttendanceForAnalysis(startDate, endDate);
        
        if (attendanceRecords.isEmpty()) {
            log.warn("No attendance records found for the specified period");
            return new ArrayList<>();
        }

        // 2. Convert to AI format and send to FastAPI
        List<Map<String, Object>> aiFormatData = convertToAIFormat(attendanceRecords);
        
        // 3. Call FastAPI service
        List<Map<String, Object>> aiResults = callAIService(aiFormatData);
        
        // 4. Convert results back to DTO format
        return convertAIResultsToDTO(aiResults);
    }

    private List<Map<String, Object>> convertToAIFormat(List<Attendance> attendanceRecords) {
        log.info("Converting {} attendance records to AI format", attendanceRecords.size());
        
        return attendanceRecords.stream()
                .filter(attendance -> attendance.getCheckOut() != null) // Only completed records
                .map(this::convertSingleRecordToAIFormat)
                .collect(Collectors.toList());
    }

    private Map<String, Object> convertSingleRecordToAIFormat(Attendance attendance) {
        // Get employee name
        String employeeName = employeeRepository.findById(attendance.getEmployeeId())
                .map(Employee::getName)
                .orElse("Unknown");

        Map<String, Object> aiRecord = new HashMap<>();
        aiRecord.put("emp_name", employeeName);
        aiRecord.put("date", attendance.getDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")));
        aiRecord.put("in_time", attendance.getCheckIn().format(DateTimeFormatter.ofPattern("HH:mm")));
        aiRecord.put("out_time", attendance.getCheckOut().format(DateTimeFormatter.ofPattern("HH:mm")));
        aiRecord.put("work_dur", formatDurationForAI(attendance.getWorkDurationMinutes()));
        aiRecord.put("ot", formatDurationForAI(attendance.getOvertimeMinutes()));
        aiRecord.put("late_by", formatDurationForAI(attendance.getLateByMinutes()));
        aiRecord.put("early_by", formatDurationForAI(attendance.getEarlyByMinutes()));

        return aiRecord;
    }

    private String formatDurationForAI(Integer minutes) {
        if (minutes == null || minutes == 0) {
            return "00:00";
        }
        int hours = minutes / 60;
        int mins = minutes % 60;
        return String.format("%02d:%02d", hours, mins);
    }

    private List<Map<String, Object>> callAIService(List<Map<String, Object>> aiFormatData) {
        try {
            log.info("Calling AI service at: {}/predict", aiServiceBaseUrl);
            
            // Prepare request
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("attendance_data", aiFormatData);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            // Call FastAPI service
            ResponseEntity<List> response = restTemplate.postForEntity(
                    aiServiceBaseUrl + "/predict", 
                    request, 
                    List.class
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                log.info("AI service returned {} results", response.getBody().size());
                return (List<Map<String, Object>>) response.getBody();
            } else {
                log.error("AI service returned error: {}", response.getStatusCode());
                throw new RuntimeException("AI service call failed");
            }

        } catch (Exception e) {
            log.error("Error calling AI service: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to analyze attendance anomalies: " + e.getMessage());
        }
    }

    private List<AttendanceAnomalyResponseDTO> convertAIResultsToDTO(List<Map<String, Object>> aiResults) {
        return aiResults.stream()
                .map(this::convertSingleAIResultToDTO)
                .collect(Collectors.toList());
    }

    private AttendanceAnomalyResponseDTO convertSingleAIResultToDTO(Map<String, Object> aiResult) {
        String employee = (String) aiResult.get("employee");
        Boolean isAnomaly = (Boolean) aiResult.get("anomaly");
        Double riskScore = ((Number) aiResult.get("risk_score")).doubleValue();
        
        // Parse date if available, otherwise use current date
        LocalDate date = LocalDate.now();
        if (aiResult.containsKey("date")) {
            try {
                date = LocalDate.parse((String) aiResult.get("date"));
            } catch (Exception e) {
                log.warn("Could not parse date from AI result: {}", aiResult.get("date"));
            }
        }

        return AttendanceAnomalyResponseDTO.builder()
                .employee(employee)
                .date(date)
                .status(isAnomaly ? "ANOMALY" : "NORMAL")
                .riskScore(riskScore)
                .build();
    }
}