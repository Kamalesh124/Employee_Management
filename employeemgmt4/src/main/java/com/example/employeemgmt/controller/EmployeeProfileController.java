package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.EmployeeProfileResponseDTO;
import com.example.employeemgmt.dto.EmployeeProfileUpdateDTO;
import com.example.employeemgmt.service.EmployeeProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/employee")
@RequiredArgsConstructor
@PreAuthorize("hasRole('EMPLOYEE') or hasRole('HR')")
@CrossOrigin(origins = "http://localhost:5173")
public class EmployeeProfileController {

    private final EmployeeProfileService employeeProfileService;

    @GetMapping("/profile")
    public ResponseEntity<EmployeeProfileResponseDTO> getProfile(Authentication authentication) {
        String email = authentication.getName();
        EmployeeProfileResponseDTO profile = employeeProfileService.getEmployeeProfile(email);
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/update-profile")
    public ResponseEntity<EmployeeProfileResponseDTO> updateProfile(
            @Valid @RequestBody EmployeeProfileUpdateDTO updateDTO,
            Authentication authentication) {
        String email = authentication.getName();
        EmployeeProfileResponseDTO updatedProfile = employeeProfileService.updateEmployeeProfile(email, updateDTO);
        return ResponseEntity.ok(updatedProfile);
    }
}