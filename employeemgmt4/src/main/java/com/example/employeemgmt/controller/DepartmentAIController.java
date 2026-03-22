package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.DepartmentRequestDTO;
import com.example.employeemgmt.dto.DepartmentResponseDTO;
import com.example.employeemgmt.service.DepartmentAIService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hr/ai")
@PreAuthorize("hasRole('HR')")
@CrossOrigin(origins = "http://localhost:5173")
public class DepartmentAIController {

    private final DepartmentAIService departmentAIService;

    public DepartmentAIController(DepartmentAIService departmentAIService) {
        this.departmentAIService = departmentAIService;
    }

    @PostMapping("/predict-department")
    public ResponseEntity<DepartmentResponseDTO> predictDepartment(
            @RequestBody DepartmentRequestDTO request) {

        DepartmentResponseDTO response =
                departmentAIService.getDepartmentPrediction(request);

        return ResponseEntity.ok(response);
    }
}