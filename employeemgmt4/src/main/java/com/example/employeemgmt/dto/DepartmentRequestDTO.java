package com.example.employeemgmt.dto;

import lombok.Data;

@Data
public class DepartmentRequestDTO {

    private Double avg_attendance_rate;
    private Double avg_late_checkins;
    private Double avg_leave_days;
    private Double task_completion_rate;
    private Double avg_performance_rating;
    private Double avg_work_hours;
    private Double task_overload_index;
    private Double engagement_score;
}