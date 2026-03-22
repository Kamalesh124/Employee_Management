package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.DashboardStatsDTO;
import com.example.employeemgmt.entity.Attendance;
import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.entity.LeaveStatus;
import com.example.employeemgmt.entity.User;
import com.example.employeemgmt.repository.AttendanceRepository;
import com.example.employeemgmt.repository.EmployeeRepository;
import com.example.employeemgmt.repository.LeaveRequestRepository;
import com.example.employeemgmt.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final UserRepository userRepository;

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("hh:mm a");

    public DashboardStatsDTO getStatsForHR(String hrEmail) {
        User hr = userRepository.findByEmail(hrEmail)
                .orElseThrow(() -> new RuntimeException("HR not found"));

        // 1. Employees assigned to this HR
        List<Employee> myEmployees = employeeRepository.findByAssignedHR(hr);
        long totalEmployees = myEmployees.size();

        List<Long> employeeIds = myEmployees.stream()
                .map(Employee::getId)
                .collect(Collectors.toList());

        // 2. Today's attendance count
        LocalDate today = LocalDate.now();
        long todayAttendance = 0;
        List<Attendance> todayRecords = new ArrayList<>();
        if (!employeeIds.isEmpty()) {
            List<Attendance> allToday = attendanceRepository
                    .findByDateBetweenOrderByDateDesc(today, today);
            todayRecords = allToday.stream()
                    .filter(a -> employeeIds.contains(a.getEmployeeId()))
                    .collect(Collectors.toList());
            todayAttendance = todayRecords.size();
        }

        // 3. Pending leaves for my employees
        long pendingLeaves = leaveRequestRepository.findAll().stream()
                .filter(l -> l.getStatus() == LeaveStatus.PENDING
                        && employeeIds.contains(l.getEmployeeId()))
                .count();

        // 4. Active alerts — employees with no check-in today (absent)
        long activeAlerts = totalEmployees - todayAttendance;
        if (activeAlerts < 0) activeAlerts = 0;

        // 5. Recent activity — last 10 attendance events for my employees
        List<DashboardStatsDTO.RecentActivityDTO> recentActivity = new ArrayList<>();
        if (!employeeIds.isEmpty()) {
            List<Attendance> recent = attendanceRepository
                    .findByDateBetweenOrderByDateDesc(today.minusDays(7), today)
                    .stream()
                    .filter(a -> employeeIds.contains(a.getEmployeeId()))
                    .limit(10)
                    .collect(Collectors.toList());

            // Build employee id→name map
            Map<Long, String> idToName = myEmployees.stream()
                    .collect(Collectors.toMap(Employee::getId, Employee::getName));

            for (Attendance a : recent) {
                String empName = idToName.getOrDefault(a.getEmployeeId(), "Unknown");
                boolean isToday = a.getDate().equals(today);

                if (a.getCheckOut() != null) {
                    recentActivity.add(DashboardStatsDTO.RecentActivityDTO.builder()
                            .name(empName)
                            .action("Checked out")
                            .time(isToday ? a.getCheckOut().format(TIME_FMT) : a.getDate().toString())
                            .type("checkout")
                            .build());
                }
                recentActivity.add(DashboardStatsDTO.RecentActivityDTO.builder()
                        .name(empName)
                        .action("Checked in")
                        .time(isToday ? a.getCheckIn().format(TIME_FMT) : a.getDate().toString())
                        .type("checkin")
                        .build());
            }
        }

        return DashboardStatsDTO.builder()
                .totalEmployees(totalEmployees)
                .todayAttendance(todayAttendance)
                .pendingLeaves(pendingLeaves)
                .activeAlerts(activeAlerts)
                .recentActivity(recentActivity)
                .build();
    }
}
