package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.EmployeeSummaryDto;
import com.example.employeemgmt.service.HROnboardingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@PreAuthorize("hasRole('HR')")
@CrossOrigin(origins = "http://localhost:5173")
public class HROnboardingController {

    private final HROnboardingService hrOnboardingService;

    @GetMapping("/api/hr/onboarding/unassigned")
    public ResponseEntity<List<EmployeeSummaryDto>> getUnassignedEmployees() {
        return ResponseEntity.ok(hrOnboardingService.getUnassignedEmployees());
    }

    @PostMapping("/api/hr/onboarding/assign/{employeeId}")
    public ResponseEntity<EmployeeSummaryDto> assignEmployee(
            @PathVariable Long employeeId,
            Authentication authentication) {
        String hrEmail = authentication.getName();
        return ResponseEntity.ok(hrOnboardingService.assignEmployee(employeeId, hrEmail));
    }

    @GetMapping("/api/hr/my-employees")
    public ResponseEntity<List<EmployeeSummaryDto>> getMyEmployees(Authentication authentication) {
        String hrEmail = authentication.getName();
        return ResponseEntity.ok(hrOnboardingService.getMyEmployees(hrEmail));
    }
}
