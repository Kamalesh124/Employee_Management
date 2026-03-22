package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.*;
import com.example.employeemgmt.entity.*;
import com.example.employeemgmt.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public LeaveRequestResponseDTO submitLeaveRequest(String employeeEmail, LeaveRequestDTO requestDTO) {
        // Validate dates
        if (requestDTO.getEndDate().isBefore(requestDTO.getStartDate())) {
            throw new RuntimeException("End date cannot be before start date");
        }

        // Find employee by email
        Employee employee = employeeRepository.findByEmail(employeeEmail)
                .orElseThrow(() -> new RuntimeException("Employee not found with email: " + employeeEmail));

        // Create leave request
        LeaveRequest leaveRequest = LeaveRequest.builder()
                .employeeId(employee.getId())
                .startDate(requestDTO.getStartDate())
                .endDate(requestDTO.getEndDate())
                .leaveType(requestDTO.getLeaveType())
                .reason(requestDTO.getReason())
                .status(LeaveStatus.PENDING)
                .build();

        LeaveRequest savedRequest = leaveRequestRepository.save(leaveRequest);
        return mapToResponseDTO(savedRequest);
    }

    public List<LeaveRequestResponseDTO> getEmployeeLeaveRequests(String employeeEmail) {
        Employee employee = employeeRepository.findByEmail(employeeEmail)
                .orElseThrow(() -> new RuntimeException("Employee not found with email: " + employeeEmail));

        List<LeaveRequest> requests = leaveRequestRepository.findByEmployeeIdOrderByCreatedAtDesc(employee.getId());
        return requests.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestResponseDTO> getPendingLeaveRequests() {
        List<LeaveRequest> pendingRequests = leaveRequestRepository.findByStatusOrderByCreatedAtDesc(LeaveStatus.PENDING);
        return pendingRequests.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestResponseDTO> getAllLeaveRequests() {
        List<LeaveRequest> allRequests = leaveRequestRepository.findAllByOrderByCreatedAtDesc();
        return allRequests.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public LeaveRequestResponseDTO approveOrRejectLeaveRequest(Long requestId, String hrEmail, LeaveApprovalDTO approvalDTO) {
        // Find HR user
        User hrUser = userRepository.findByEmail(hrEmail)
                .orElseThrow(() -> new RuntimeException("HR user not found with email: " + hrEmail));

        // Find leave request
        LeaveRequest leaveRequest = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found with id: " + requestId));

        // Check if already processed
        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {
            throw new RuntimeException("Leave request has already been processed");
        }

        // Update status
        leaveRequest.setStatus(approvalDTO.getApproved() ? LeaveStatus.APPROVED : LeaveStatus.REJECTED);
        leaveRequest.setApprovedBy(hrUser.getId());
        leaveRequest.setApprovedAt(LocalDateTime.now());

        LeaveRequest updatedRequest = leaveRequestRepository.save(leaveRequest);

        // Send email to employee
        Employee employee = employeeRepository.findById(leaveRequest.getEmployeeId()).orElse(null);
        if (employee != null) {
            if (approvalDTO.getApproved()) {
                emailService.sendLeaveApprovedEmail(
                        employee.getEmail(),
                        employee.getName(),
                        leaveRequest.getLeaveType(),
                        leaveRequest.getStartDate(),
                        leaveRequest.getEndDate(),
                        hrUser.getName()
                );
            } else {
                emailService.sendLeaveRejectedEmail(
                        employee.getEmail(),
                        employee.getName(),
                        leaveRequest.getLeaveType(),
                        leaveRequest.getStartDate(),
                        leaveRequest.getEndDate(),
                        hrUser.getName()
                );
            }
        }

        return mapToResponseDTO(updatedRequest);
    }

    public LeaveRequestResponseDTO getLeaveRequestById(Long requestId) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found with id: " + requestId));
        return mapToResponseDTO(leaveRequest);
    }

    private LeaveRequestResponseDTO mapToResponseDTO(LeaveRequest leaveRequest) {
        // Get employee details
        Employee employee = employeeRepository.findById(leaveRequest.getEmployeeId())
                .orElse(null);

        // Get approver details if available
        String approvedByName = null;
        if (leaveRequest.getApprovedBy() != null) {
            User approver = userRepository.findById(leaveRequest.getApprovedBy())
                    .orElse(null);
            if (approver != null) {
                approvedByName = approver.getName();
            }
        }

        return LeaveRequestResponseDTO.builder()
                .id(leaveRequest.getId())
                .employeeId(leaveRequest.getEmployeeId())
                .employeeName(employee != null ? employee.getName() : "Unknown")
                .employeeEmail(employee != null ? employee.getEmail() : "Unknown")
                .startDate(leaveRequest.getStartDate())
                .endDate(leaveRequest.getEndDate())
                .leaveType(leaveRequest.getLeaveType())
                .reason(leaveRequest.getReason())
                .status(leaveRequest.getStatus())
                .createdAt(leaveRequest.getCreatedAt())
                .approvedByName(approvedByName)
                .approvedAt(leaveRequest.getApprovedAt())
                .build();
    }
}