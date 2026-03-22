package com.example.employeemgmt.dto;

import lombok.Data;
import java.util.Map;

@Data
public class DepartmentResponseDTO {

    private Double productivity_score;
    private String performance_category;
    private String trend;
    private String attendance_category;
    private String attendance_alert;
    private String workload_status;
    private String ai_insight;
    private Map<String, Object> attendance_details;
}