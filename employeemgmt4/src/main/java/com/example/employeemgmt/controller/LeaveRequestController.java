package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.*;
import com.example.employeemgmt.service.LeaveRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/employee/leave")
@RequiredArgsConstructor
@PreAuthorize("hasRole('EMPLOYEE') or hasRole('HR')")
@CrossOrigin(origins = "http://localhost:5173")
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;

    @PostMapping("/request")
    public ResponseEntity<LeaveRequestResponseDTO> submitLeaveRequest(
            @Valid @RequestBody LeaveRequestDTO requestDTO,
            Authentication authentication) {
        String employeeEmail = authentication.getName();
        LeaveRequestResponseDTO response = leaveRequestService.submitLeaveRequest(employeeEmail, requestDTO);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my-requests")
    public ResponseEntity<List<LeaveRequestResponseDTO>> getMyLeaveRequests(Authentication authentication) {
        String employeeEmail = authentication.getName();
        List<LeaveRequestResponseDTO> requests = leaveRequestService.getEmployeeLeaveRequests(employeeEmail);
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/request/{id}")
    public ResponseEntity<LeaveRequestResponseDTO> getLeaveRequestById(@PathVariable Long id) {
        LeaveRequestResponseDTO request = leaveRequestService.getLeaveRequestById(id);
        return ResponseEntity.ok(request);
    }
}