package com.example.employeemgmt.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.Duration;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private Long employeeId;

    @Column(nullable = false)
    private LocalDate date;

    @Column(name = "check_in", nullable = false)
    private LocalTime checkIn;

    @Column(name = "check_out")
    private LocalTime checkOut;

    @Column(name = "work_duration_minutes")
    private Integer workDurationMinutes;

    @Column(name = "overtime_minutes")
    private Integer overtimeMinutes;

    @Column(name = "late_by_minutes")
    private Integer lateByMinutes;

    @Column(name = "early_by_minutes")
    private Integer earlyByMinutes;

    @Builder.Default
    private String status = "CHECKED_IN";

    // Helper method to get check-in time (for backward compatibility)
    public LocalTime getCheckInTime() {
        return checkIn;
    }

    // Helper method to get check-out time (for backward compatibility)
    public LocalTime getCheckOutTime() {
        return checkOut;
    }

    // Helper method to calculate work duration in minutes
    public void calculateWorkDuration() {
        if (checkIn != null && checkOut != null) {
            // Calculate work duration in minutes
            Duration workDuration = Duration.between(checkIn, checkOut);
            this.workDurationMinutes = (int) workDuration.toMinutes();
            this.status = "COMPLETED";
            
            // Calculate late arrival (assuming 9:00 AM standard)
            LocalTime standardStart = LocalTime.of(9, 0);
            if (checkIn.isAfter(standardStart)) {
                Duration lateDuration = Duration.between(standardStart, checkIn);
                this.lateByMinutes = (int) lateDuration.toMinutes();
            } else {
                this.lateByMinutes = 0;
            }
            
            // Calculate early departure (assuming 5:30 PM standard)
            LocalTime standardEnd = LocalTime.of(17, 30);
            if (checkOut.isBefore(standardEnd)) {
                Duration earlyDuration = Duration.between(checkOut, standardEnd);
                this.earlyByMinutes = (int) earlyDuration.toMinutes();
            } else {
                this.earlyByMinutes = 0;
            }
            
            // Calculate overtime (if worked beyond 8 hours = 480 minutes)
            int standardWorkMinutes = 480; // 8 hours
            if (this.workDurationMinutes > standardWorkMinutes) {
                this.overtimeMinutes = this.workDurationMinutes - standardWorkMinutes;
            } else {
                this.overtimeMinutes = 0;
            }
        }
    }
    
    // Helper methods to get formatted duration strings
    public String getFormattedWorkDuration() {
        return formatMinutes(workDurationMinutes);
    }
    
    public String getFormattedOvertime() {
        return formatMinutes(overtimeMinutes);
    }
    
    public String getFormattedLateBy() {
        return formatMinutes(lateByMinutes);
    }
    
    public String getFormattedEarlyBy() {
        return formatMinutes(earlyByMinutes);
    }
    
    public String getWorkDuration() {
        return getFormattedWorkDuration();
    }
    
    public String getOvertime() {
        return getFormattedOvertime();
    }
    
    public String getLateBy() {
        return getFormattedLateBy();
    }
    
    public String getEarlyBy() {
        return getFormattedEarlyBy();
    }
    
    private String formatMinutes(Integer minutes) {
        if (minutes == null || minutes == 0) {
            return "0m";
        }
        int hours = minutes / 60;
        int mins = minutes % 60;
        if (hours > 0) {
            return String.format("%dh %dm", hours, mins);
        } else {
            return String.format("%dm", mins);
        }
    }
}