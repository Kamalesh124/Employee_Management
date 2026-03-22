package com.example.employeemgmt.dto;

import lombok.Data;
import java.util.Map;

@Data
public class AttendanceResponseDTO {

    private String emp_name;
    private String date;
    private String status;
    private Double risk_score;
    private Map<String, Object> features;
}