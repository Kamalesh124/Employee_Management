package com.example.employeemgmt.spec;

import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.entity.User;
import org.springframework.data.jpa.domain.Specification;

public class EmployeeSpecification {

    public static Specification<Employee> assignedToHR(User hr) {
        return (root, query, cb) -> cb.equal(root.get("assignedHR"), hr);
    }

    public static Specification<Employee> hasDepartment(String department) {
        return (root, query, cb) -> department == null ? null : cb.equal(root.get("department"), department);
    }

    public static Specification<Employee> hasRole(String role) {
        return (root, query, cb) -> role == null ? null : cb.equal(root.get("role"), role);
    }

    public static Specification<Employee> hasStatus(String status) {
        return (root, query, cb) -> status == null ? null : cb.equal(root.get("status"), status);
    }

    public static Specification<Employee> searchByNameOrEmail(String search) {
        return (root, query, cb) -> {
            if (search == null) return null;
            String like = "%" + search.toLowerCase() + "%";
            return cb.or(
                cb.like(cb.lower(root.get("name")), like),
                cb.like(cb.lower(root.get("email")), like)
            );
        };
    }

    public static Specification<Employee> minPerformance(Double rating) {
        return (root, query, cb) -> rating == null ? null : cb.greaterThanOrEqualTo(root.get("performanceRating"), rating);
    }

    public static Specification<Employee> minAttendance(Double attendance) {
        return (root, query, cb) -> attendance == null ? null : cb.greaterThanOrEqualTo(root.get("attendanceRate"), attendance);
    }
}
