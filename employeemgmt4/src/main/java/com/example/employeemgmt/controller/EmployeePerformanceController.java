package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.EmployeePerformanceRequestDTO;
import com.example.employeemgmt.dto.EmployeePerformanceResponseDTO;
import com.example.employeemgmt.service.EmployeePerformanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hr/ai/employee_perform")
@PreAuthorize("hasRole('HR')")
@CrossOrigin(origins = "http://localhost:5173")
public class EmployeePerformanceController {

    private final EmployeePerformanceService service;

    public EmployeePerformanceController(EmployeePerformanceService service) {
        this.service = service;
    }

    @PostMapping("/predict-performance")
    public ResponseEntity<EmployeePerformanceResponseDTO>
    predictEmployeePerformance(
            @RequestBody EmployeePerformanceRequestDTO request) {

        EmployeePerformanceResponseDTO response =
                service.predictPerformance(request);

        return ResponseEntity.ok(response);
    }
}