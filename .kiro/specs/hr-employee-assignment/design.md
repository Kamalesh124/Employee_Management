# Design Document: HR–Employee Assignment

## Overview

This feature adds a one-to-many HR–Employee assignment system to the existing Spring Boot + React application. The core change is adding an `assigned_hr_id` nullable foreign key to the `Employee` entity. A new `HRAssignmentController` and `HRAssignmentService` handle the assignment logic. The existing `EmployeeController.getEmployees` endpoint is scoped to return only the requesting HR's assigned employees. A new React page, `OnboardingPortal`, is added to the HR sidebar.

The design deliberately minimises changes to existing code: the `Employee` entity gains one field, the `EmployeeRepository` gains two query methods, and the existing `EmployeeController` is updated to scope its list query. Everything else is new.

---

## Architecture

```mermaid
graph TD
    subgraph Frontend
        Sidebar --> OnboardingPortal
        Sidebar --> Employees
        OnboardingPortal -->|GET /api/hr/onboarding/unassigned| Backend
        OnboardingPortal -->|POST /api/hr/onboarding/assign/{id}| Backend
        Employees -->|GET /api/hr/employees| Backend
    end

    subgraph Backend
        Backend --> HRAssignmentController
        Backend --> EmployeeController
        HRAssignmentController --> HRAssignmentService
        EmployeeController --> EmployeeService
        HRAssignmentService --> EmployeeRepository
        HRAssignmentService --> UserRepository
        EmployeeService --> EmployeeRepository
    end

    subgraph Database
        EmployeeRepository --> employees_table
        UserRepository --> users_table
        employees_table -->|assigned_hr_id FK| users_table
    end
```

---

## Components and Interfaces

### Backend

#### 1. `Employee` entity (modified)

Add one field:

```java
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "assigned_hr_id", nullable = true,
            foreignKey = @ForeignKey(name = "fk_employee_assigned_hr"))
private User assignedHr;
```

Hibernate's `ddl-auto=update` will add the column. For ON DELETE SET NULL behaviour the FK is defined at the database level (see Testing Strategy).

#### 2. `EmployeeRepository` (modified)

```java
List<Employee> findByAssignedHrIsNull();
List<Employee> findByAssignedHr_Id(Long hrId);
```

#### 3. `HRAssignmentService` (new)

```java
public interface HRAssignmentService {
    List<Employee> getUnassignedEmployees();
    Employee assignEmployeeToHr(Long employeeId, String hrEmail);
}
```

- `getUnassignedEmployees()` – delegates to `findByAssignedHrIsNull()`.
- `assignEmployeeToHr(employeeId, hrEmail)` – loads the `Employee` (throws `EntityNotFoundException` if missing), checks `assignedHr == null` (throws `AlreadyAssignedException` if not), loads the `User` by email, sets `employee.assignedHr = hrUser`, saves.

#### 4. `HRAssignmentController` (new)

```
GET  /api/hr/onboarding/unassigned          → 200 List<EmployeeDto>
POST /api/hr/onboarding/assign/{employeeId} → 200 EmployeeDto | 404 | 409
```

Both endpoints are `@PreAuthorize("hasRole('HR')")`. The HR identity is resolved from `SecurityContextHolder` (the JWT filter already sets `principal = email`).

#### 5. `EmployeeController` (modified)

`getEmployees()` is updated to scope results to the requesting HR:

```java
// Before: returns all employees matching filter
// After: adds .and(EmployeeSpecification.hasAssignedHr(hrId)) to the spec
```

The HR's user ID is resolved from `SecurityContextHolder` → `UserRepository.findByEmail`.

#### 6. `EmployeeSpecification` (modified)

Add:

```java
public static Specification<Employee> hasAssignedHr(Long hrId) {
    return (root, query, cb) ->
        hrId == null ? cb.conjunction()
                     : cb.equal(root.get("assignedHr").get("id"), hrId);
}
```

### Frontend

#### 7. `onboardingAPI` (new, in `api.js`)

```js
export const onboardingAPI = {
  getUnassigned: () => api.get('/api/hr/onboarding/unassigned'),
  assign: (employeeId) => api.post(`/api/hr/onboarding/assign/${employeeId}`),
};
```

#### 8. `OnboardingPortal.jsx` (new page)

- Fetches unassigned employees on mount.
- Renders a table/card list with employee name, email, department.
- Each row has an "Assign to Me" button.
- On click: calls `onboardingAPI.assign(id)`, on success removes the employee from local state.
- Shows loading spinner, empty state, and inline error messages.

#### 9. `Sidebar.jsx` (modified)

Adds "Onboarding Portal" nav item to `hrOnlyItems`, pointing to `/hr/onboarding`.

#### 10. `App.jsx` (modified)

Adds route: `<Route path="/hr/onboarding" element={<OnboardingPortal />} />`.

---

## Data Models

### Employee table (modified)

| Column           | Type    | Constraints                                      |
|------------------|---------|--------------------------------------------------|
| id               | BIGINT  | PK, auto-increment                               |
| name             | VARCHAR | NOT NULL                                         |
| email            | VARCHAR | NOT NULL, UNIQUE                                 |
| department       | VARCHAR | nullable                                         |
| role             | VARCHAR | nullable                                         |
| status           | VARCHAR | default 'Active'                                 |
| performance_rating | DOUBLE | nullable                                        |
| attendance_rate  | DOUBLE  | nullable                                         |
| phone_number     | VARCHAR | nullable                                         |
| address          | VARCHAR | nullable                                         |
| job_title        | VARCHAR | nullable                                         |
| user_id          | BIGINT  | FK → users(id), NOT NULL, UNIQUE                 |
| assigned_hr_id   | BIGINT  | FK → users(id), nullable, ON DELETE SET NULL     |

### HR table (users, unchanged)

| Column   | Type    | Constraints          |
|----------|---------|----------------------|
| id       | BIGINT  | PK, auto-increment   |
| name     | VARCHAR |                      |
| email    | VARCHAR | UNIQUE               |
| password | VARCHAR |                      |
| role     | ENUM    | HR / EMPLOYEE        |

### Relationship

- `employees.assigned_hr_id` → `users.id` (nullable FK, ON DELETE SET NULL)
- One HR (`users` row with `role=HR`) → many `employees`

---

## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: New employee always starts unassigned

*For any* employee signup request with role `EMPLOYEE`, the resulting `Employee` record persisted to the database SHALL have `assignedHr == null`.

**Validates: Requirements 1.1**

---

### Property 2: Unassigned list contains exactly null-assigned employees

*For any* set of employees in the database (with mixed assignment states), the result of `getUnassignedEmployees()` SHALL contain exactly those employees whose `assignedHr` is `null` — no more, no fewer.

**Validates: Requirements 2.1, 2.2, 4.3**

---

### Property 3: Assignment round-trip

*For any* HR user and any unassigned employee, after calling `assignEmployeeToHr(employeeId, hrEmail)`, fetching the employee by ID SHALL return a record where `assignedHr.id == hrUser.id`.

**Validates: Requirements 3.1, 3.2, 5.2**

---

### Property 4: Double-assignment is rejected

*For any* employee that already has a non-null `assignedHr`, calling `assignEmployeeToHr` on that employee SHALL throw `AlreadyAssignedException` (mapped to HTTP 409), and the employee's `assignedHr` SHALL remain unchanged.

**Validates: Requirements 3.3**

---

### Property 5: HR employee list isolation

*For any* two distinct HR users HR-A and HR-B, and any employee assigned to HR-A, the result of `findByAssignedHr_Id(hrB.id)` SHALL NOT contain that employee.

**Validates: Requirements 4.1, 4.2, 7.1**

---

### Property 6: HR deletion cascades to null assignment

*For any* HR user with one or more assigned employees, after deleting that HR user from the database, all previously assigned employees SHALL have `assigned_hr_id = NULL` in the database.

**Validates: Requirements 5.3**

---

## Error Handling

| Scenario | Exception | HTTP Status | Response Body |
|---|---|---|---|
| Employee not found | `EntityNotFoundException` | 404 | `{"error": "Employee not found with id: {id}"}` |
| Employee already assigned | `AlreadyAssignedException` | 409 | `{"error": "Employee {id} is already assigned to an HR"}` |
| Unauthenticated request | Spring Security | 401 | default Spring Security response |
| Insufficient role (non-HR) | Spring Security `@PreAuthorize` | 403 | default Spring Security response |

A `@RestControllerAdvice` global exception handler maps `EntityNotFoundException` → 404 and `AlreadyAssignedException` → 409.

---

## Testing Strategy

### Unit Tests (JUnit 5 + Mockito)

- `HRAssignmentServiceTest`: test `assignEmployeeToHr` with mocked repository — happy path, employee not found, already assigned.
- `EmployeeControllerTest`: test that `getEmployees` applies the `hasAssignedHr` specification when called by an HR user.
- `OnboardingPortal` (React Testing Library): render with mocked API — loading state, populated list, empty state, error state, assign button removes row.

### Property-Based Tests (JUnit 5 + jqwik)

The project uses Java/Spring Boot, so **jqwik** is the chosen property-based testing library. Add to `pom.xml`:

```xml
<dependency>
    <groupId>net.jqwik</groupId>
    <artifactId>jqwik</artifactId>
    <version>1.8.4</version>
    <scope>test</scope>
</dependency>
```

Each property test runs a minimum of **100 tries** (jqwik default is 1000, which is fine).

Tag format: `Feature: hr-employee-assignment, Property {N}: {property_text}`

#### Property 1 test — `HRAssignmentServicePropertyTest`

```
// Feature: hr-employee-assignment, Property 1: New employee always starts unassigned
@Property
void newEmployeeAlwaysStartsUnassigned(@ForAll String name, @ForAll String email) {
    // Generate random employee via AuthService.signup with role=EMPLOYEE
    // Assert employee.getAssignedHr() == null
}
```

#### Property 2 test — `HRAssignmentServicePropertyTest`

```
// Feature: hr-employee-assignment, Property 2: Unassigned list contains exactly null-assigned employees
@Property
void unassignedListContainsExactlyNullAssigned(@ForAll List<@From("employees") Employee> employees) {
    // Seed DB with mixed-state employees
    // Call getUnassignedEmployees()
    // Assert result == employees.stream().filter(e -> e.getAssignedHr() == null).collect(toList())
}
```

#### Property 3 test — `HRAssignmentServicePropertyTest`

```
// Feature: hr-employee-assignment, Property 3: Assignment round-trip
@Property
void assignmentRoundTrip(@ForAll("hrUsers") User hr, @ForAll("unassignedEmployees") Employee emp) {
    assignmentService.assignEmployeeToHr(emp.getId(), hr.getEmail());
    Employee fetched = employeeRepository.findById(emp.getId()).orElseThrow();
    assertThat(fetched.getAssignedHr().getId()).isEqualTo(hr.getId());
}
```

#### Property 4 test — `HRAssignmentServicePropertyTest`

```
// Feature: hr-employee-assignment, Property 4: Double-assignment is rejected
@Property
void doubleAssignmentIsRejected(@ForAll("hrUsers") User hr, @ForAll("assignedEmployees") Employee emp) {
    assertThatThrownBy(() -> assignmentService.assignEmployeeToHr(emp.getId(), hr.getEmail()))
        .isInstanceOf(AlreadyAssignedException.class);
    Employee fetched = employeeRepository.findById(emp.getId()).orElseThrow();
    assertThat(fetched.getAssignedHr()).isNotNull(); // unchanged
}
```

#### Property 5 test — `HRAssignmentServicePropertyTest`

```
// Feature: hr-employee-assignment, Property 5: HR employee list isolation
@Property
void hrEmployeeListIsolation(@ForAll("hrPairs") Pair<User, User> hrPair,
                              @ForAll("unassignedEmployees") Employee emp) {
    User hrA = hrPair.first(), hrB = hrPair.second();
    assignmentService.assignEmployeeToHr(emp.getId(), hrA.getEmail());
    List<Employee> hrBList = employeeRepository.findByAssignedHr_Id(hrB.getId());
    assertThat(hrBList).doesNotContain(emp);
}
```

#### Property 6 test — `HRAssignmentServicePropertyTest`

```
// Feature: hr-employee-assignment, Property 6: HR deletion cascades to null assignment
@Property
void hrDeletionCascadesToNull(@ForAll("hrUsers") User hr,
                               @ForAll @Size(min=1, max=5) List<@From("unassignedEmployees") Employee> emps) {
    emps.forEach(e -> assignmentService.assignEmployeeToHr(e.getId(), hr.getEmail()));
    userRepository.deleteById(hr.getId());
    emps.forEach(e -> {
        Employee fetched = employeeRepository.findById(e.getId()).orElseThrow();
        assertThat(fetched.getAssignedHr()).isNull();
    });
}
```

### Integration / Example Tests

- `HRAssignmentControllerIT` (Spring Boot `@SpringBootTest` + `MockMvc`):
  - Unauthorized request → 401
  - EMPLOYEE role request → 403
  - Non-existent employee → 404
  - Schema check: `assigned_hr_id` column is nullable FK

### ON DELETE SET NULL

Since Hibernate does not natively support `ON DELETE SET NULL` via annotation in all versions, the FK constraint is added via a Flyway/Liquibase migration or a `@PostConstruct` SQL script:

```sql
ALTER TABLE employee
  ADD CONSTRAINT fk_employee_assigned_hr
  FOREIGN KEY (assigned_hr_id) REFERENCES users(id)
  ON DELETE SET NULL;
```

Given the project uses `ddl-auto=update`, this constraint is added as a one-time migration script run at startup, or handled by a `@EventListener(ApplicationReadyEvent.class)` that executes the DDL if the constraint does not already exist.
