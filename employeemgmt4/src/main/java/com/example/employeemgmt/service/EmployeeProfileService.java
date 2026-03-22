package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.EmployeeProfileResponseDTO;
import com.example.employeemgmt.dto.EmployeeProfileUpdateDTO;
import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class EmployeeProfileService {

    private final EmployeeRepository employeeRepository;

    public EmployeeProfileResponseDTO getEmployeeProfile(String email) {
        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Employee profile not found for email: " + email));

        // Eagerly initialize assignedHR to avoid lazy-load issues outside session
        if (employee.getAssignedHR() != null) {
            employee.getAssignedHR().getName(); // trigger load
        }

        return mapToProfileResponseDTO(employee);
    }

    public EmployeeProfileResponseDTO updateEmployeeProfile(String email, EmployeeProfileUpdateDTO updateDTO) {
        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Employee profile not found for email: " + email));
        
        // Update only the fields that employees are allowed to modify
        if (updateDTO.getPhoneNumber() != null) {
            employee.setPhoneNumber(updateDTO.getPhoneNumber());
        }
        if (updateDTO.getAddress() != null) {
            employee.setAddress(updateDTO.getAddress());
        }
        
        Employee savedEmployee = employeeRepository.save(employee);
        return mapToProfileResponseDTO(savedEmployee);
    }

    private EmployeeProfileResponseDTO mapToProfileResponseDTO(Employee employee) {
        EmployeeProfileResponseDTO.EmployeeProfileResponseDTOBuilder builder = EmployeeProfileResponseDTO.builder()
                .id(employee.getId())
                .name(employee.getName())
                .email(employee.getEmail())
                .department(employee.getDepartment())
                .role(employee.getRole())
                .jobTitle(employee.getJobTitle())
                .phoneNumber(employee.getPhoneNumber())
                .address(employee.getAddress())
                .status(employee.getStatus())
                .performanceRating(employee.getPerformanceRating())
                .attendanceRate(employee.getAttendanceRate());

        if (employee.getAssignedHR() != null) {
            builder.assignedHrName(employee.getAssignedHR().getName())
                   .assignedHrEmail(employee.getAssignedHR().getEmail());
        }

        return builder.build();
    }
}