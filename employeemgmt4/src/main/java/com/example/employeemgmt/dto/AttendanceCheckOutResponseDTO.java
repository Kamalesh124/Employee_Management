package com.example.employeemgmt.dto;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceCheckOutResponseDTO {
    private Long attendanceId;
    private Long employeeId;
    private LocalDate date;
    private LocalTime checkInTime;
    private LocalTime checkOutTime;
    private String workDuration;
    private String overtime;
    private String lateBy;
    private String earlyBy;
    private String status;
    private String message;
}