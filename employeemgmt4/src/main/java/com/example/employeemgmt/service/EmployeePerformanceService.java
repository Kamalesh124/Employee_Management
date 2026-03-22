package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.EmployeePerformanceRequestDTO;
import com.example.employeemgmt.dto.EmployeePerformanceResponseDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class EmployeePerformanceService {

    private final RestTemplate restTemplate;

    @Value("${ai.employee.performance.url}")
    private String aiUrl;

    public EmployeePerformanceService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public EmployeePerformanceResponseDTO predictPerformance(
            EmployeePerformanceRequestDTO request) {

        return restTemplate.postForObject(
                aiUrl,
                request,
                EmployeePerformanceResponseDTO.class
        );
    }
}