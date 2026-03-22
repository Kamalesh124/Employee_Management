package com.example.employeemgmt.dto;

import lombok.*;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceAnomalyRequestDTO {
    private LocalDate startDate;
    private LocalDate endDate;
}