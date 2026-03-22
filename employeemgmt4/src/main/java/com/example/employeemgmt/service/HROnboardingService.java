package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.EmployeeSummaryDto;
import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.entity.Role;
import com.example.employeemgmt.entity.User;
import com.example.employeemgmt.repository.EmployeeRepository;
import com.example.employeemgmt.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HROnboardingService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public List<EmployeeSummaryDto> getUnassignedEmployees() {
        return employeeRepository.findByAssignedHRIsNull()
                .stream()
                .map(this::toSummary)
                .collect(Collectors.toList());
    }

    public List<EmployeeSummaryDto> getMyEmployees(String hrEmail) {
        User hr = getHRUser(hrEmail);
        return employeeRepository.findByAssignedHR(hr)
                .stream()
                .map(this::toSummary)
                .collect(Collectors.toList());
    }

    @Transactional
    public EmployeeSummaryDto assignEmployee(Long employeeId, String hrEmail) {
        User hr = getHRUser(hrEmail);

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + employeeId));

        if (employee.getAssignedHR() != null) {
            throw new RuntimeException("Employee is already assigned to an HR");
        }

        employee.setAssignedHR(hr);
        Employee saved = employeeRepository.save(employee);

        // Send notification email to the employee
        emailService.sendHRAssignmentEmail(
            employee.getEmail(),
            employee.getName(),
            hr.getName(),
            hr.getEmail()
        );

        return toSummary(saved);
    }

    private User getHRUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("HR user not found: " + email));
        if (user.getRole() != Role.HR) {
            throw new RuntimeException("User is not an HR");
        }
        return user;
    }

    private EmployeeSummaryDto toSummary(Employee e) {
        return EmployeeSummaryDto.builder()
                .id(e.getId())
                .userId(e.getUser() != null ? e.getUser().getId() : null)
                .name(e.getName())
                .email(e.getEmail())
                .department(e.getDepartment())
                .jobTitle(e.getJobTitle())
                .status(e.getStatus())
                .build();
    }
}
