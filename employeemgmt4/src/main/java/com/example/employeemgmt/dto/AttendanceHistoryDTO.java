package com.example.employeemgmt.dto;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceHistoryDTO {
    private Long attendanceId;
    private LocalDate date;
    private LocalTime checkIn;
    private LocalTime checkOut;
    private String workDuration;
    private String overtime;
    private String lateBy;
    private String earlyBy;
    private String status;
}