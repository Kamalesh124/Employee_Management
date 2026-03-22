package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AttendanceAIService {

    private final RestTemplate restTemplate;

    @Value("${ai.attendance.base-url}")
    private String baseUrl;

    // POST: Predict anomaly
    public Object predictAttendance(AttendanceRequestDTO request) {
        try {
            log.info("Calling AI service at: {}/predict-single", baseUrl);
            log.info("Request data: emp_name={}, date={}", request.getEmp_name(), request.getDate());
            
            Object response = restTemplate.postForObject(
                    baseUrl + "/predict-single",
                    request,
                    Object.class
            );
            
            log.info("AI service response received successfully");
            return response;
            
        } catch (RestClientException e) {
            log.error("RestClient error calling predict endpoint: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to connect to AI service: " + e.getMessage());
        } catch (Exception e) {
            log.error("Unexpected error calling predict endpoint: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to predict attendance: " + e.getMessage());
        }
    }

    // GET: HR Alerts
    public HRAlertsResponseDTO getHRAlerts() {
        try {
            log.info("Fetching HR alerts from AI service at: {}/hr-alerts", baseUrl);
            
            HRAlertsResponseDTO response = restTemplate.getForObject(
                    baseUrl + "/hr-alerts",
                    HRAlertsResponseDTO.class
            );
            
            log.info("HR alerts received successfully");
            return response;
            
        } catch (RestClientException e) {
            log.error("RestClient error fetching HR alerts: {}", e.getMessage(), e);
            // Return empty response instead of throwing
            HRAlertsResponseDTO emptyResponse = new HRAlertsResponseDTO();
            emptyResponse.setTotal_alerts(0);
            emptyResponse.setEmployees(new ArrayList<>());
            return emptyResponse;
        } catch (Exception e) {
            log.error("Unexpected error fetching HR alerts: {}", e.getMessage(), e);
            // Return empty response instead of throwing
            HRAlertsResponseDTO emptyResponse = new HRAlertsResponseDTO();
            emptyResponse.setTotal_alerts(0);
            emptyResponse.setEmployees(new ArrayList<>());
            return emptyResponse;
        }
    }

    // GET: Stats
    public AttendanceStatsDTO getStats() {
        try {
            log.info("Fetching attendance statistics from AI service at: {}/stats", baseUrl);
            
            AttendanceStatsDTO response = restTemplate.getForObject(
                    baseUrl + "/stats",
                    AttendanceStatsDTO.class
            );
            
            log.info("Attendance stats received successfully");
            return response;
            
        } catch (RestClientException e) {
            log.error("RestClient error fetching stats: {}", e.getMessage(), e);
            // Return empty response instead of throwing
            AttendanceStatsDTO emptyResponse = new AttendanceStatsDTO();
            emptyResponse.setTotal_records(0);
            emptyResponse.setTotal_employees(0);
            emptyResponse.setAnomalous_records(0);
            emptyResponse.setNormal_records(0);
            emptyResponse.setAnomaly_rate(0.0);
            return emptyResponse;
        } catch (Exception e) {
            log.error("Unexpected error fetching stats: {}", e.getMessage(), e);
            // Return empty response instead of throwing
            AttendanceStatsDTO emptyResponse = new AttendanceStatsDTO();
            emptyResponse.setTotal_records(0);
            emptyResponse.setTotal_employees(0);
            emptyResponse.setAnomalous_records(0);
            emptyResponse.setNormal_records(0);
            emptyResponse.setAnomaly_rate(0.0);
            return emptyResponse;
        }
    }
}