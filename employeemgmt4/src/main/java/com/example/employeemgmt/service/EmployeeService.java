package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.*;
import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.entity.User;
import com.example.employeemgmt.repository.AttendanceRepository;
import com.example.employeemgmt.repository.EmployeeRepository;
import com.example.employeemgmt.repository.UserRepository;
import com.example.employeemgmt.spec.EmployeeSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository repository;
    private final UserRepository userRepository;
    private final AttendanceRepository attendanceRepository;

    public Employee saveEmployee(EmployeeRequestDto dto, String hrEmail) {
        User user = userRepository.findByEmail(dto.getEmail())
                .orElseThrow(() -> new RuntimeException("User with email " + dto.getEmail() + " does not exist. Employee must have a corresponding user account."));

        User hr = userRepository.findByEmail(hrEmail)
                .orElseThrow(() -> new RuntimeException("HR user not found"));

        Employee emp = Employee.builder()
                .name(dto.getName())
                .email(dto.getEmail())
                .department(dto.getDepartment())
                .role(dto.getRole())
                .status(dto.getStatus() != null ? dto.getStatus() : "Active")
                .phoneNumber(dto.getPhoneNumber())
                .address(dto.getAddress())
                .jobTitle(dto.getJobTitle())
                .performanceRating(dto.getPerformanceRating())
                .attendanceRate(dto.getAttendanceRate())
                .user(user)
                .assignedHR(hr)
                .build();

        return repository.save(emp);
    }

    public Employee updateEmployee(Long employeeId, EmployeeUpdateDto dto) {
        Employee employee = repository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + employeeId));
        
        // Update only non-null fields
        if (dto.getName() != null) employee.setName(dto.getName());
        if (dto.getDepartment() != null) employee.setDepartment(dto.getDepartment());
        if (dto.getRole() != null) employee.setRole(dto.getRole());
        if (dto.getStatus() != null) employee.setStatus(dto.getStatus());
        if (dto.getPhoneNumber() != null) employee.setPhoneNumber(dto.getPhoneNumber());
        if (dto.getAddress() != null) employee.setAddress(dto.getAddress());
        if (dto.getJobTitle() != null) employee.setJobTitle(dto.getJobTitle());
        if (dto.getPerformanceRating() != null) employee.setPerformanceRating(dto.getPerformanceRating());
        if (dto.getAttendanceRate() != null) employee.setAttendanceRate(dto.getAttendanceRate());
        
        return repository.save(employee);
    }

    public Employee findByEmail(String email) {
        return repository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Employee not found with email: " + email));
    }

    public Employee findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + id));
    }

    public List<Employee> getFilteredEmployees(EmployeeFilterRequest filter, String hrEmail) {
        User hr = userRepository.findByEmail(hrEmail)
                .orElseThrow(() -> new RuntimeException("HR user not found"));

        Specification<Employee> spec = Specification
                .where(EmployeeSpecification.assignedToHR(hr))
                .and(EmployeeSpecification.hasDepartment(filter.getDepartment()))
                .and(EmployeeSpecification.hasRole(filter.getRole()))
                .and(EmployeeSpecification.hasStatus(filter.getStatus()))
                .and(EmployeeSpecification.searchByNameOrEmail(filter.getSearch()))
                .and(EmployeeSpecification.minPerformance(filter.getMinPerformance()))
                .and(EmployeeSpecification.minAttendance(filter.getMinAttendance()));

        return repository.findAll(spec);
    }

    public void deleteEmployee(Long employeeId) {
        if (!repository.existsById(employeeId)) {
            throw new RuntimeException("Employee not found with id: " + employeeId);
        }
        repository.deleteById(employeeId);
    }

    public SuggestedAttendanceDTO getSuggestedAttendance(Long employeeId) {
        Employee employee = repository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + employeeId));

        LocalDate startOfYear = LocalDate.of(LocalDate.now().getYear(), 1, 1);
        LocalDate today = LocalDate.now();

        // Count weekdays (Mon–Fri) from Jan 1 to today
        int totalWorkingDays = 0;
        LocalDate cursor = startOfYear;
        while (!cursor.isAfter(today)) {
            DayOfWeek dow = cursor.getDayOfWeek();
            if (dow != DayOfWeek.SATURDAY && dow != DayOfWeek.SUNDAY) {
                totalWorkingDays++;
            }
            cursor = cursor.plusDays(1);
        }

        long attended = attendanceRepository.countCompletedAttendance(employeeId, startOfYear, today);

        double rate = totalWorkingDays > 0
                ? Math.round((attended * 100.0 / totalWorkingDays) * 100.0) / 100.0
                : 0.0;

        return SuggestedAttendanceDTO.builder()
                .employeeId(employeeId)
                .employeeName(employee.getName())
                .attendedDays((int) attended)
                .totalWorkingDays(totalWorkingDays)
                .suggestedRate(rate)
                .currentRate(employee.getAttendanceRate())
                .build();
    }
}
