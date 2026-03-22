package com.example.employeemgmt.dto;

import lombok.Data;
import jakarta.validation.constraints.*;

@Data
public class SignupRequest {
    @NotBlank(message = "Name is required")
    private String name;
    
    @Email(message = "Valid email is required")
    @NotBlank(message = "Email is required")
    private String email;
    
    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
    
    @NotBlank(message = "Role is required")
    private String role; // HR, EMPLOYEE
    
    // Optional fields for employee signup (only used when role is EMPLOYEE)
    private String department;
    private String jobTitle;
    private String phoneNumber;

    // Optional: set by HR portal to auto-assign the new employee
    private String assignedHrEmail;
}
