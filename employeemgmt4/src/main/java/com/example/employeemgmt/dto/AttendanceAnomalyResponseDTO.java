package com.example.employeemgmt.dto;

import lombok.*;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceAnomalyResponseDTO {
    private String employee;
    private LocalDate date;
    private String status;
    private Double riskScore;
}