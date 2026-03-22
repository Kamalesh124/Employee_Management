package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.*;
import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.entity.Role;
import com.example.employeemgmt.entity.User;
import com.example.employeemgmt.repository.EmployeeRepository;
import com.example.employeemgmt.repository.UserRepository;
import com.example.employeemgmt.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository repo;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    public void signup(SignupRequest req) {
        // Check if user already exists
        if (repo.findByEmail(req.getEmail()).isPresent()) {
            throw new RuntimeException("User with this email already exists");
        }
        
        User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .password(encoder.encode(req.getPassword()))
                .role(Role.valueOf(req.getRole().toUpperCase()))
                .build();
        User savedUser = repo.save(user);

        // Auto-create Employee record if role is EMPLOYEE
        if (Role.EMPLOYEE.equals(savedUser.getRole())) {
            Employee.EmployeeBuilder empBuilder = Employee.builder()
                    .name(req.getName())
                    .email(req.getEmail())
                    .department(req.getDepartment())
                    .jobTitle(req.getJobTitle())
                    .role(savedUser.getRole().name())
                    .status("Active")
                    .phoneNumber(req.getPhoneNumber())
                    .user(savedUser);

            // If HR is creating this employee, auto-assign
            if (req.getAssignedHrEmail() != null && !req.getAssignedHrEmail().isBlank()) {
                repo.findByEmail(req.getAssignedHrEmail())
                    .ifPresent(empBuilder::assignedHR);
            }

            employeeRepository.save(empBuilder.build());
        }
    }

    public AuthResponse login(LoginRequest req) {
        User user = repo.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!encoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole(), user.getName());
        return new AuthResponse(token);
    }

    public void deleteUser(String email) {
        User user = repo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // If user is an employee, delete the employee record (which will cascade delete the user)
        if (user.getRole() == Role.EMPLOYEE) {
            employeeRepository.findByEmail(email)
                    .ifPresent(employee -> employeeRepository.delete(employee));
        } else {
            // If user is HR, just delete the user
            repo.delete(user);
        }
    }
}
