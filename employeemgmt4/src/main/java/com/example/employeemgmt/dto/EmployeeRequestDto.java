package com.example.employeemgmt.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeRequestDto {

    @NotBlank(message = "Name is required")
    private String name;

    @Email(message = "Valid email is required")
    @NotBlank(message = "Email is required")
    private String email;

    private String department;
    private String role;
    private String status;
    private String phoneNumber;
    private String address;
    private String jobTitle;
    
    // Performance metrics (can be null)
    @DecimalMin(value = "0.0", message = "Performance rating must be non-negative")
    @DecimalMax(value = "5.0", message = "Performance rating must not exceed 5.0")
    private Double performanceRating;
    
    @DecimalMin(value = "0.0", message = "Attendance rate must be non-negative")
    @DecimalMax(value = "100.0", message = "Attendance rate must not exceed 100%")
    private Double attendanceRate;
}
