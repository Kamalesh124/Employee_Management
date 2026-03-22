package com.example.employeemgmt.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmployeeProfileResponseDTO {
    
    private Long id;
    private String name;
    private String email;
    private String department;
    private String role;
    private String jobTitle;
    private String phoneNumber;
    private String address;
    private String status;
    
    // Performance metrics (read-only for employee)
    private Double performanceRating;
    private Double attendanceRate;

    // Assigned HR info
    private String assignedHrName;
    private String assignedHrEmail;
}