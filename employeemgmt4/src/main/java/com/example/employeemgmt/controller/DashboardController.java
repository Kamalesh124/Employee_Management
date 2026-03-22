package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.DashboardStatsDTO;
import com.example.employeemgmt.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hr/dashboard")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HR')")
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDTO> getStats(Authentication authentication) {
        return ResponseEntity.ok(dashboardService.getStatsForHR(authentication.getName()));
    }
}
