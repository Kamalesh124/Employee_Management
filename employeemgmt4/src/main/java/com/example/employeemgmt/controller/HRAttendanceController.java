package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.*;
import com.example.employeemgmt.service.AttendanceAnomalyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/hr/attendance")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "http://localhost:5173")
public class HRAttendanceController {

    private final AttendanceAnomalyService attendanceAnomalyService;

    @PostMapping("/anomaly-check")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<List<AttendanceAnomalyResponseDTO>> analyzeAttendanceAnomalies(
            @RequestBody AttendanceAnomalyRequestDTO request) {
        
        try {
            log.info("HR anomaly analysis request for period: {} to {}", 
                    request.getStartDate(), request.getEndDate());
            
            // Validate date range
            if (request.getStartDate() == null || request.getEndDate() == null) {
                throw new RuntimeException("Start date and end date are required");
            }
            
            if (request.getStartDate().isAfter(request.getEndDate())) {
                throw new RuntimeException("Start date cannot be after end date");
            }
            
            // Limit analysis to reasonable time periods (e.g., max 3 months)
            if (request.getStartDate().isBefore(LocalDate.now().minusMonths(3))) {
                throw new RuntimeException("Analysis period cannot exceed 3 months");
            }
            
            List<AttendanceAnomalyResponseDTO> results = attendanceAnomalyService
                    .analyzeAttendanceAnomalies(request.getStartDate(), request.getEndDate());
            
            log.info("Anomaly analysis completed. Found {} records", results.size());
            return ResponseEntity.ok(results);
            
        } catch (Exception e) {
            log.error("Attendance anomaly analysis failed: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/anomaly-check/quick")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<List<AttendanceAnomalyResponseDTO>> quickAnomalyCheck() {
        try {
            log.info("HR quick anomaly analysis request (last 7 days)");
            
            LocalDate endDate = LocalDate.now();
            LocalDate startDate = endDate.minusDays(7);
            
            List<AttendanceAnomalyResponseDTO> results = attendanceAnomalyService
                    .analyzeAttendanceAnomalies(startDate, endDate);
            
            log.info("Quick anomaly analysis completed. Found {} records", results.size());
            return ResponseEntity.ok(results);
            
        } catch (Exception e) {
            log.error("Quick attendance anomaly analysis failed: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().build();
        }
    }
}