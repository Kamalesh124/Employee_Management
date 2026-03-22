package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.*;
import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.entity.User;
import com.example.employeemgmt.repository.EmployeeRepository;
import com.example.employeemgmt.repository.UserRepository;
import com.example.employeemgmt.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/employee/attendance")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasRole('EMPLOYEE')")
@CrossOrigin(origins = "http://localhost:5173")
public class EmployeeAttendanceController {

    private final AttendanceService attendanceService;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    @PostMapping("/checkin")
    public ResponseEntity<AttendanceCheckInResponseDTO> checkIn(Authentication authentication) {
        try {
            // Extract employee ID from JWT token
            Long employeeId = extractEmployeeIdFromAuth(authentication);
            log.info("Check-in request from employee: {}", employeeId);
            
            AttendanceCheckInResponseDTO response = attendanceService.checkIn(employeeId);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Check-in failed: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(AttendanceCheckInResponseDTO.builder()
                            .message("Check-in failed: " + e.getMessage())
                            .build());
        }
    }

    @PostMapping("/checkout")
    public ResponseEntity<AttendanceCheckOutResponseDTO> checkOut(Authentication authentication) {
        try {
            // Extract employee ID from JWT token
            Long employeeId = extractEmployeeIdFromAuth(authentication);
            log.info("Check-out request from employee: {}", employeeId);
            
            AttendanceCheckOutResponseDTO response = attendanceService.checkOut(employeeId);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Check-out failed: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(AttendanceCheckOutResponseDTO.builder()
                            .message("Check-out failed: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/history")
    public ResponseEntity<List<AttendanceHistoryDTO>> getAttendanceHistory(
            Authentication authentication,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        try {
            // Extract employee ID from JWT token
            Long employeeId = extractEmployeeIdFromAuth(authentication);
            
            // Default to last 30 days if dates not provided
            if (startDate == null) {
                startDate = LocalDate.now().minusDays(30);
            }
            if (endDate == null) {
                endDate = LocalDate.now();
            }
            
            log.info("Attendance history request from employee: {} for period: {} to {}", 
                    employeeId, startDate, endDate);
            
            List<AttendanceHistoryDTO> history = attendanceService.getAttendanceHistory(
                    employeeId, startDate, endDate);
            
            return ResponseEntity.ok(history);
            
        } catch (Exception e) {
            log.error("Failed to fetch attendance history: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    private Long extractEmployeeIdFromAuth(Authentication authentication) {
        // Get email from JWT token
        String email = authentication.getName();
        
        // Find the user by email
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User not found for email: " + email);
        }
        
        // Find the employee by user ID
        Optional<Employee> employeeOpt = employeeRepository.findByUserId(userOpt.get().getId());
        if (employeeOpt.isEmpty()) {
            throw new RuntimeException("Employee profile not found for user: " + email);
        }
        
        return employeeOpt.get().getId();
    }
}