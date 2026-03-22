package com.example.employeemgmt.dto;

import lombok.Data;

@Data
public class AttendanceRequestDTO {

    private String emp_name;
    private String date;
    private String in_time;
    private String out_time;
    private String work_dur;
    private String ot;
    private String late_by;
    private String early_by;
}