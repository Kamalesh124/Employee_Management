package com.example.employeemgmt.repository;

import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.entity.User;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long>, JpaSpecificationExecutor<Employee> {
    
    Optional<Employee> findByEmail(String email);
    
    Optional<Employee> findByUserId(Long userId);
    
    boolean existsByEmail(String email);
    
    boolean existsByUserId(Long userId);

    List<Employee> findByAssignedHRIsNull();

    List<Employee> findByAssignedHR(User assignedHR);
}
