# Implementation Plan: HR–Employee Assignment

## Overview

Implement the HR–Employee assignment feature incrementally: first extend the data model, then add backend service/controller, then scope the existing employee list, then build the frontend portal.

## Tasks

- [ ] 1. Extend the Employee entity and repository
  - Add `assignedHr` field to `Employee.java` as a nullable `@ManyToOne` referencing `User`
  - Add `findByAssignedHrIsNull()` and `findByAssignedHr_Id(Long hrId)` to `EmployeeRepository`
  - Add `hasAssignedHr(Long hrId)` static method to `EmployeeSpecification`
  - _Requirements: 1.1, 1.2, 5.1_

  - [ ]* 1.1 Write property test: new employee always starts unassigned
    - **Property 1: New employee always starts unassigned**
    - **Validates: Requirements 1.1**

- [ ] 2. Add AlreadyAssignedException and global exception handler
  - Create `AlreadyAssignedException` (RuntimeException) in a new `exception` package
  - Create `GlobalExceptionHandler` (`@RestControllerAdvice`) mapping `AlreadyAssignedException` → 409 and `EntityNotFoundException` → 404
  - _Requirements: 3.3, 3.4_

- [ ] 3. Implement HRAssignmentService
  - Create `HRAssignmentService` with `getUnassignedEmployees()` and `assignEmployeeToHr(Long employeeId, String hrEmail)`
  - `getUnassignedEmployees()` calls `employeeRepository.findByAssignedHrIsNull()`
  - `assignEmployeeToHr` loads employee (throws `EntityNotFoundException` if absent), checks `assignedHr == null` (throws `AlreadyAssignedException` if not), loads HR user by email, sets and saves
  - _Requirements: 2.1, 3.1, 3.3, 3.4_

  - [ ]* 3.1 Write property test: unassigned list contains exactly null-assigned employees
    - **Property 2: Unassigned list contains exactly null-assigned employees**
    - **Validates: Requirements 2.1, 2.2, 4.3**

  - [ ]* 3.2 Write property test: assignment round-trip
    - **Property 3: Assignment round-trip**
    - **Validates: Requirements 3.1, 3.2, 5.2**

  - [ ]* 3.3 Write property test: double-assignment is rejected
    - **Property 4: Double-assignment is rejected**
    - **Validates: Requirements 3.3**

- [ ] 4. Implement HRAssignmentController
  - Create `HRAssignmentController` at `/api/hr/onboarding` with `@PreAuthorize("hasRole('HR')")`
  - `GET /unassigned` → calls `service.getUnassignedEmployees()`, returns 200 with list
  - `POST /assign/{employeeId}` → resolves HR email from `SecurityContextHolder`, calls `service.assignEmployeeToHr`, returns 200 with updated employee
  - _Requirements: 2.1, 2.3, 3.1, 3.2, 3.3, 3.4, 3.5_

  - [ ]* 4.1 Write integration example tests for HRAssignmentController
    - Unauthorized request → 401, EMPLOYEE role → 403, non-existent employee → 404
    - _Requirements: 2.3, 3.4, 3.5_

- [ ] 5. Scope EmployeeController.getEmployees to the requesting HR
  - In `EmployeeController.getEmployees`, resolve the HR's user ID from `SecurityContextHolder` via `UserRepository.findByEmail`
  - Add `.and(EmployeeSpecification.hasAssignedHr(hrId))` to the existing specification chain in `EmployeeService.getFilteredEmployees` (pass `hrId` as a new parameter or via an updated `EmployeeFilterRequest`)
  - _Requirements: 4.1, 7.1_

  - [ ]* 5.1 Write property test: HR employee list isolation
    - **Property 5: HR employee list isolation**
    - **Validates: Requirements 4.1, 4.2, 7.1**

- [ ] 6. Add ON DELETE SET NULL constraint for assigned_hr_id
  - Add a `@EventListener(ApplicationReadyEvent.class)` bean (or a `CommandLineRunner`) that executes the DDL to add the FK with `ON DELETE SET NULL` if it does not already exist
  - SQL: `ALTER TABLE employee ADD CONSTRAINT fk_employee_assigned_hr FOREIGN KEY (assigned_hr_id) REFERENCES users(id) ON DELETE SET NULL`
  - _Requirements: 5.1, 5.3_

  - [ ]* 6.1 Write property test: HR deletion cascades to null assignment
    - **Property 6: HR deletion cascades to null assignment**
    - **Validates: Requirements 5.3**

- [ ] 7. Checkpoint — ensure all backend tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Add onboardingAPI to frontend api.js
  - Add `onboardingAPI` object with `getUnassigned()` and `assign(employeeId)` methods to `frontend/src/services/api.js`
  - _Requirements: 6.2, 6.3_

- [ ] 9. Build OnboardingPortal React page
  - Create `frontend/src/pages/OnboardingPortal.jsx`
  - On mount, call `onboardingAPI.getUnassigned()` and store results in state
  - Render a table with columns: Name, Email, Department, and an "Assign to Me" button per row
  - On button click, call `onboardingAPI.assign(id)`; on success remove the employee from local state
  - Show a loading spinner while fetching, an empty-state message when the list is empty, and an inline error message on API failure
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

  - [ ]* 9.1 Write unit tests for OnboardingPortal
    - Test loading state, populated list render, empty state, error state, and that assign button removes the row on success
    - _Requirements: 6.2, 6.3, 6.4, 6.5, 6.6_

- [ ] 10. Add Onboarding Portal to sidebar and routing
  - In `Sidebar.jsx`, add "Onboarding Portal" nav item to `hrOnlyItems` pointing to `/hr/onboarding`
  - In `App.jsx`, add `<Route path="/hr/onboarding" element={<OnboardingPortal />} />` inside the protected layout
  - _Requirements: 6.1_

- [ ] 11. Final checkpoint — ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use jqwik (add `net.jqwik:jqwik:1.8.4` to `pom.xml` test scope)
- The ON DELETE SET NULL constraint (task 6) is critical for data integrity when HRs are deleted
