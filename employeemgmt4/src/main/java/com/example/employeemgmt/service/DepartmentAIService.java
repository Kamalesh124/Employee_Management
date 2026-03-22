package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.DepartmentRequestDTO;
import com.example.employeemgmt.dto.DepartmentResponseDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class DepartmentAIService {

    private final RestTemplate restTemplate;

    @Value("${ai.department.url}")
    private String aiUrl;

    public DepartmentAIService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public DepartmentResponseDTO getDepartmentPrediction(DepartmentRequestDTO request) {

        return restTemplate.postForObject(
                aiUrl,
                request,
                DepartmentResponseDTO.class
        );
    }
}