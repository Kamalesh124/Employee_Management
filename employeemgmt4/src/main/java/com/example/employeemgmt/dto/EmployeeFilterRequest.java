package com.example.employeemgmt.dto;

import lombok.*;

@Getter
@Setter
public class EmployeeFilterRequest {

    private String department;
    private String role;
    private String status;
    private String search;
    private Double minPerformance;
    private Double minAttendance;
}
