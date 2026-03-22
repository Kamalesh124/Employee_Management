package com.example.employeemgmt.dto;

import lombok.Data;

@Data
public class AttendanceStatsDTO {

    private Integer total_records;
    private Integer total_employees;
    private Integer anomalous_records;
    private Integer normal_records;
    private Double anomaly_rate;
}