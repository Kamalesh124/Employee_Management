package com.example.employeemgmt.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LeaveApprovalDTO {

    @NotNull(message = "Approval decision is required")
    private Boolean approved;

    @Size(max = 500, message = "Comments must not exceed 500 characters")
    private String comments;
}