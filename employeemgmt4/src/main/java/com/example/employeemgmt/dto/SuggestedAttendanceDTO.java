package com.example.employeemgmt.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SuggestedAttendanceDTO {
    private Long employeeId;
    private String employeeName;
    private int attendedDays;
    private int totalWorkingDays;   // weekdays from Jan 1 this year to today
    private double suggestedRate;   // attendedDays / totalWorkingDays * 100
    private Double currentRate;     // what is stored in DB right now
}
