package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.*;
import com.example.employeemgmt.service.AttendanceAIService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hr/ai/attendance")
@PreAuthorize("hasRole('HR')")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Slf4j
public class AttendanceAIController {

    private final AttendanceAIService service;

    // POST: Predict anomaly
    @PostMapping("/predict")
    public ResponseEntity<?> predictAttendance(
            @RequestBody AttendanceRequestDTO request) {
        try {
            log.info("Predicting attendance anomaly for: {}", request.getEmp_name());
            Object result = service.predictAttendance(request);
            
            if (result != null) {
                log.info("Prediction successful");
                return ResponseEntity.ok(result);
            }
            log.warn("No prediction result returned");
            return ResponseEntity.badRequest().body("No prediction result");
        } catch (Exception e) {
            log.error("Error predicting attendance: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    // GET: HR alerts
    @GetMapping("/hr-alerts")
    public ResponseEntity<?> getHRAlerts() {
        try {
            log.info("Fetching HR alerts");
            HRAlertsResponseDTO result = service.getHRAlerts();
            log.info("HR alerts fetched successfully");
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("Error fetching HR alerts: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    // GET: Stats
    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        try {
            log.info("Fetching attendance statistics");
            AttendanceStatsDTO result = service.getStats();
            log.info("Attendance stats fetched successfully");
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("Error fetching stats: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }
}