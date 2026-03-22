package com.example.employeemgmt.dto;

import lombok.Data;
import java.util.Map;

@Data
public class EmployeePerformanceResponseDTO {

    private String predicted_performance;

    private Map<String, Double> confidence;

    private String timestamp;
}