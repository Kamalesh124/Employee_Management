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
@RequestMapping("/api/hr/leave")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HR')")
@CrossOrigin(origins = "http://localhost:5173")
public class HRLeaveManagementController {

    private final LeaveRequestService leaveRequestService;

    @GetMapping("/pending")
    public ResponseEntity<List<LeaveRequestResponseDTO>> getPendingLeaveRequests() {
        List<LeaveRequestResponseDTO> pendingRequests = leaveRequestService.getPendingLeaveRequests();
        return ResponseEntity.ok(pendingRequests);
    }

    @GetMapping("/all")
    public ResponseEntity<List<LeaveRequestResponseDTO>> getAllLeaveRequests() {
        List<LeaveRequestResponseDTO> allRequests = leaveRequestService.getAllLeaveRequests();
        return ResponseEntity.ok(allRequests);
    }

    @GetMapping("/request/{id}")
    public ResponseEntity<LeaveRequestResponseDTO> getLeaveRequestById(@PathVariable Long id) {
        LeaveRequestResponseDTO request = leaveRequestService.getLeaveRequestById(id);
        return ResponseEntity.ok(request);
    }

    @PutMapping("/request/{id}/approve")
    public ResponseEntity<LeaveRequestResponseDTO> approveOrRejectLeaveRequest(
            @PathVariable Long id,
            @Valid @RequestBody LeaveApprovalDTO approvalDTO,
            Authentication authentication) {
        String hrEmail = authentication.getName();
        LeaveRequestResponseDTO response = leaveRequestService.approveOrRejectLeaveRequest(id, hrEmail, approvalDTO);
        return ResponseEntity.ok(response);
    }
}