package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.*;
import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
@RestController
@RequestMapping("/api/hr/employees")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HR')")
@CrossOrigin(origins = "http://localhost:5173")
public class EmployeeController {

    private final EmployeeService service;

    @PostMapping
    public ResponseEntity<Employee> createEmployee(@Valid @RequestBody EmployeeRequestDto dto, Authentication authentication) {
        return ResponseEntity.ok(service.saveEmployee(dto, authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<List<Employee>> getEmployees(EmployeeFilterRequest filter, Authentication authentication) {
        return ResponseEntity.ok(service.getFilteredEmployees(filter, authentication.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployeeById(@PathVariable Long id) {
        return ResponseEntity.ok(service.findById(id));
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<Employee> getEmployeeByEmail(@PathVariable String email) {
        return ResponseEntity.ok(service.findByEmail(email));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Employee> updateEmployee(
            @PathVariable Long id, 
            @Valid @RequestBody EmployeeUpdateDto dto) {
        return ResponseEntity.ok(service.updateEmployee(id, dto));
    }

    @GetMapping("/{id}/suggested-attendance")
    public ResponseEntity<SuggestedAttendanceDTO> getSuggestedAttendance(@PathVariable Long id) {
        return ResponseEntity.ok(service.getSuggestedAttendance(id));
    }

    @PatchMapping("/{id}/performance")
    public ResponseEntity<Employee> updateEmployeePerformance(
            @PathVariable Long id,
            @RequestParam(required = false) Double performanceRating,
            @RequestParam(required = false) Double attendanceRate) {

        EmployeeUpdateDto dto = new EmployeeUpdateDto();
        if (performanceRating != null) dto.setPerformanceRating(performanceRating);
        if (attendanceRate != null)    dto.setAttendanceRate(attendanceRate);

        return ResponseEntity.ok(service.updateEmployee(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteEmployee(@PathVariable Long id) {
        service.deleteEmployee(id);
        return ResponseEntity.ok("Employee deleted successfully");
    }
}
