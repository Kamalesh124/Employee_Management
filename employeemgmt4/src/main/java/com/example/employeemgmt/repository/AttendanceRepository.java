package com.example.employeemgmt.repository;

import com.example.employeemgmt.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    
    // Find today's attendance for an employee
    Optional<Attendance> findByEmployeeIdAndDate(Long employeeId, LocalDate date);
    
    // Get attendance history for an employee
    List<Attendance> findByEmployeeIdAndDateBetweenOrderByDateDesc(
        Long employeeId, LocalDate startDate, LocalDate endDate);
    
    // Get all attendance records for a date range (for HR analysis)
    List<Attendance> findByDateBetweenOrderByDateDesc(LocalDate startDate, LocalDate endDate);
    
    // Get attendance records for specific employees in date range
    @Query("SELECT a FROM Attendance a WHERE a.employeeId IN :employeeIds AND a.date BETWEEN :startDate AND :endDate ORDER BY a.date DESC")
    List<Attendance> findByEmployeeIdsAndDateRange(
        @Param("employeeIds") List<Long> employeeIds, 
        @Param("startDate") LocalDate startDate, 
        @Param("endDate") LocalDate endDate);
    
    // Check if employee already checked in today
    @Query("SELECT a FROM Attendance a WHERE a.employeeId = :employeeId AND a.date = :date AND a.status = 'CHECKED_IN'")
    Optional<Attendance> findTodayActiveAttendance(@Param("employeeId") Long employeeId, @Param("date") LocalDate date);
    // Count completed attendance records for an employee from a start date to today
    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.employeeId = :employeeId AND a.date >= :startDate AND a.date <= :endDate AND a.status = 'COMPLETED'")
    long countCompletedAttendance(@Param("employeeId") Long employeeId,
                                  @Param("startDate") LocalDate startDate,
                                  @Param("endDate") LocalDate endDate);
}