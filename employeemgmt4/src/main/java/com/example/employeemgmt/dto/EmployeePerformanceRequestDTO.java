package com.example.employeemgmt.dto;

import lombok.Data;

@Data
public class EmployeePerformanceRequestDTO {

    private String Department;
    private String Gender;
    private Integer Age;
    private String Job_Title;
    private Integer Years_At_Company;
    private String Education_Level;
    private Double Monthly_Salary;
    private Integer Work_Hours_Per_Week;
    private Integer Projects_Handled;
    private Integer Overtime_Hours;
    private Integer Sick_Days;
    private Integer Remote_Work_Frequency;
    private Integer Team_Size;
    private Integer Training_Hours;
    private Integer Promotions;
    private Double Employee_Satisfaction_Score;
}