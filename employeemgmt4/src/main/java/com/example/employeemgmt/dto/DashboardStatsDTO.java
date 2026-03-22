package com.example.employeemgmt.dto;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDTO {
    private long totalEmployees;
    private long todayAttendance;
    private long pendingLeaves;
    private long activeAlerts;
    private List<RecentActivityDTO> recentActivity;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentActivityDTO {
        private String name;
        private String action;
        private String time;
        private String type; // checkin, checkout, leave, anomaly
    }
}
