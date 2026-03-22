package com.example.employeemgmt.dto;

import lombok.Data;
import java.util.List;

@Data
public class HRAlertsResponseDTO {

    private Integer total_alerts;
    private List<EmployeeAlertDTO> employees;

    @Data
    public static class EmployeeAlertDTO {
        private String emp_name;
        private Integer anomaly_count;
    }
}