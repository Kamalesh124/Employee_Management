package com.example.employeemgmt.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;
    
    @Column(nullable = false, unique = true)
    private String email;
    
    private String department;
    private String role;
    
    @Builder.Default
    private String status = "Active";
    
    // These fields can be null initially and filled by HR later
    private Double performanceRating;
    private Double attendanceRate;
    private String phoneNumber;
    private String address;
    private String jobTitle;
    
    // Foreign key relationship to User table with cascade delete
    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    // HR assignment - nullable, set when an HR claims this employee
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_hr_id", nullable = true)
    private User assignedHR;
}
