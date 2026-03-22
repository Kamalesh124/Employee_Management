package com.example.employeemgmt.dto;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceCheckInResponseDTO {
    private Long attendanceId;
    private Long employeeId;
    private LocalDate date;
    private LocalTime checkInTime;
    private String status;
    private String message;
}