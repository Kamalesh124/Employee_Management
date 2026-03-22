package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.*;
import com.example.employeemgmt.entity.Attendance;
import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.repository.AttendanceRepository;
import com.example.employeemgmt.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final EmailService emailService;

    public AttendanceCheckInResponseDTO checkIn(Long employeeId) {
        log.info("Processing check-in for employee: {}", employeeId);
        
        // Verify employee exists
        Optional<Employee> employee = employeeRepository.findById(employeeId);
        if (employee.isEmpty()) {
            throw new RuntimeException("Employee not found");
        }

        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();

        // Check if already checked in today
        Optional<Attendance> existingAttendance = attendanceRepository.findTodayActiveAttendance(employeeId, today);
        if (existingAttendance.isPresent()) {
            throw new RuntimeException("Already checked in today");
        }

        // Create new attendance record
        Attendance attendance = Attendance.builder()
                .employeeId(employeeId)
                .date(today)
                .checkIn(now)
                .status("CHECKED_IN")
                .build();

        attendance = attendanceRepository.save(attendance);
        log.info("Check-in successful for employee: {} at {}", employeeId, now);

        // Send check-in email
        emailService.sendCheckInEmail(
                employee.get().getEmail(),
                employee.get().getName(),
                today, now
        );

        return AttendanceCheckInResponseDTO.builder()
                .attendanceId(attendance.getId())
                .employeeId(employeeId)
                .date(today)
                .checkInTime(now)
                .status("CHECKED_IN")
                .message("Check-in successful")
                .build();
    }

    public AttendanceCheckOutResponseDTO checkOut(Long employeeId) {
        log.info("Processing check-out for employee: {}", employeeId);
        
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();

        // Find today's attendance record
        Optional<Attendance> attendanceOpt = attendanceRepository.findTodayActiveAttendance(employeeId, today);
        if (attendanceOpt.isEmpty()) {
            throw new RuntimeException("No active check-in found for today");
        }

        Attendance attendance = attendanceOpt.get();
        attendance.setCheckOut(now);
        attendance.calculateWorkDuration(); // This will set all calculated fields

        attendance = attendanceRepository.save(attendance);
        log.info("Check-out successful for employee: {} at {}", employeeId, now);

        // Capture final references for lambda
        final Attendance savedAttendance = attendance;
        final LocalTime checkOutTime = now;
        final LocalDate checkOutDate = today;

        // Send check-out email
        employeeRepository.findById(employeeId).ifPresent(emp ->
            emailService.sendCheckOutEmail(
                    emp.getEmail(),
                    emp.getName(),
                    checkOutDate,
                    savedAttendance.getCheckIn(),
                    checkOutTime,
                    savedAttendance.getFormattedWorkDuration(),
                    savedAttendance.getFormattedOvertime(),
                    savedAttendance.getFormattedLateBy()
            )
        );

        return AttendanceCheckOutResponseDTO.builder()
                .attendanceId(attendance.getId())
                .employeeId(employeeId)
                .date(today)
                .checkInTime(attendance.getCheckIn())
                .checkOutTime(now)
                .workDuration(attendance.getFormattedWorkDuration())
                .overtime(attendance.getFormattedOvertime())
                .lateBy(attendance.getFormattedLateBy())
                .earlyBy(attendance.getFormattedEarlyBy())
                .status("COMPLETED")
                .message("Check-out successful")
                .build();
    }

    public List<AttendanceHistoryDTO> getAttendanceHistory(Long employeeId, LocalDate startDate, LocalDate endDate) {
        log.info("Fetching attendance history for employee: {} from {} to {}", employeeId, startDate, endDate);
        
        List<Attendance> attendanceList = attendanceRepository.findByEmployeeIdAndDateBetweenOrderByDateDesc(
                employeeId, startDate, endDate);

        return attendanceList.stream()
                .map(this::convertToHistoryDTO)
                .collect(Collectors.toList());
    }

    public List<Attendance> getAttendanceForAnalysis(LocalDate startDate, LocalDate endDate) {
        log.info("Fetching attendance data for AI analysis from {} to {}", startDate, endDate);
        return attendanceRepository.findByDateBetweenOrderByDateDesc(startDate, endDate);
    }

    private AttendanceHistoryDTO convertToHistoryDTO(Attendance attendance) {
        return AttendanceHistoryDTO.builder()
                .attendanceId(attendance.getId())
                .date(attendance.getDate())
                .checkIn(attendance.getCheckIn())
                .checkOut(attendance.getCheckOut())
                .workDuration(attendance.getFormattedWorkDuration())
                .overtime(attendance.getFormattedOvertime())
                .lateBy(attendance.getFormattedLateBy())
                .earlyBy(attendance.getFormattedEarlyBy())
                .status(attendance.getStatus())
                .build();
    }

    private String formatDuration(Duration duration) {
        if (duration == null) {
            return "00:00";
        }
        long hours = duration.toHours();
        long minutes = duration.toMinutesPart();
        return String.format("%02d:%02d", hours, minutes);
    }
}