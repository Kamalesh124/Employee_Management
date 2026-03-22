# Requirements Document

## Introduction

This feature implements a one-to-many HR–Employee assignment system within the existing Spring Boot + React employee management application. When a new employee signs up, they are initially unassigned. Each HR user has an Onboarding Portal that lists all unassigned employees. An HR can claim an employee, which sets `assigned_hr_id` on the employee record and makes that employee exclusively visible to and manageable by the assigned HR. The feature extends the existing `Employee` entity, adds new REST endpoints, and adds a new frontend page accessible from the HR sidebar.

## Glossary

- **Assignment_Service**: The Spring Boot service responsible for HR–employee assignment business logic.
- **Assignment_Controller**: The Spring Boot REST controller exposing assignment endpoints.
- **Employee**: A user with role `EMPLOYEE`, represented by the `Employee` entity in the database.
- **HR**: A user with role `HR`, represented by the `User` entity with `role = HR`.
- **Onboarding_Portal**: The frontend page that displays all unassigned employees to an HR user.
- **Unassigned_Employee**: An employee whose `assigned_hr_id` column is `NULL`.
- **Assigned_Employee**: An employee whose `assigned_hr_id` column is set to a valid HR user ID.
- **JWT_Context**: The authenticated HR user identity extracted from the JWT token in the request.

## Requirements

### Requirement 1: Employee Onboarding State

**User Story:** As a system, I want newly registered employees to start in an unassigned state, so that any HR can discover and claim them through the Onboarding Portal.

#### Acceptance Criteria

1. WHEN a new user signs up with role `EMPLOYEE`, THE Assignment_Service SHALL set the `assigned_hr_id` field on the created `Employee` record to `NULL`.
2. THE Employee entity SHALL include an `assigned_hr_id` column that is a nullable foreign key referencing the `users` table.
3. WHEN an employee's `assigned_hr_id` is `NULL`, THE Assignment_Service SHALL consider that employee unassigned.

---

### Requirement 2: Unassigned Employee List

**User Story:** As an HR user, I want to see all unassigned employees in my Onboarding Portal, so that I can select employees to manage.

#### Acceptance Criteria

1. WHEN an authenticated HR user requests the unassigned employee list, THE Assignment_Controller SHALL return all employees where `assigned_hr_id IS NULL`.
2. WHEN an employee has been assigned to any HR, THE Assignment_Controller SHALL exclude that employee from the unassigned list.
3. THE Assignment_Controller SHALL require a valid JWT token with role `HR` to access the unassigned employee list endpoint.
4. IF the unassigned employee list is empty, THEN THE Assignment_Controller SHALL return an empty array with HTTP status 200.

---

### Requirement 3: HR Assignment Action

**User Story:** As an HR user, I want to assign an unassigned employee to myself, so that I can begin managing that employee.

#### Acceptance Criteria

1. WHEN an authenticated HR user submits an assignment request for an unassigned employee, THE Assignment_Service SHALL set `employee.assigned_hr_id` to the HR user's ID and persist the change to the database.
2. WHEN an assignment is successfully persisted, THE Assignment_Controller SHALL return the updated employee record with HTTP status 200.
3. IF the target employee already has a non-null `assigned_hr_id`, THEN THE Assignment_Controller SHALL return HTTP status 409 (Conflict) with a descriptive error message.
4. IF the target employee does not exist, THEN THE Assignment_Controller SHALL return HTTP status 404 with a descriptive error message.
5. THE Assignment_Controller SHALL require a valid JWT token with role `HR` to perform an assignment.

---

### Requirement 4: Post-Assignment Visibility

**User Story:** As an HR user, I want to see only my own assigned employees in my employee list, so that I manage only the employees assigned to me.

#### Acceptance Criteria

1. WHEN an authenticated HR user requests their employee list, THE Assignment_Controller SHALL return only employees where `assigned_hr_id` equals the requesting HR's user ID.
2. WHEN an employee is assigned to HR-A, THE Assignment_Controller SHALL exclude that employee from the employee list returned to HR-B.
3. WHEN an employee is assigned to HR-A, THE Assignment_Controller SHALL exclude that employee from the unassigned list visible to all HRs.

---

### Requirement 5: Assignment Persistence

**User Story:** As a system, I want the HR–employee mapping to be durably stored in the database, so that assignments survive application restarts.

#### Acceptance Criteria

1. THE Employee entity SHALL store `assigned_hr_id` as a column with a database-level foreign key constraint referencing `users(id)`.
2. WHEN an assignment is made, THE Assignment_Service SHALL persist the updated `assigned_hr_id` value using JPA and the change SHALL be reflected in subsequent queries.
3. WHEN an HR user is deleted, THE Assignment_Service SHALL set `assigned_hr_id` to `NULL` for all employees previously assigned to that HR (ON DELETE SET NULL behaviour).

---

### Requirement 6: Onboarding Portal UI

**User Story:** As an HR user, I want an Onboarding Portal page in my dashboard, so that I can view and claim unassigned employees from the frontend.

#### Acceptance Criteria

1. WHEN an HR user is logged in, THE Onboarding_Portal SHALL be accessible via a sidebar navigation link labelled "Onboarding Portal".
2. WHEN the Onboarding_Portal page loads, THE Onboarding_Portal SHALL fetch and display the list of unassigned employees from the backend.
3. WHEN an HR user clicks the "Assign to Me" button for an employee, THE Onboarding_Portal SHALL call the assignment API endpoint and, upon success, remove that employee from the displayed list.
4. IF the assignment API call fails, THEN THE Onboarding_Portal SHALL display an error message to the HR user without navigating away from the page.
5. WHILE the unassigned employee list is loading, THE Onboarding_Portal SHALL display a loading indicator.
6. IF there are no unassigned employees, THEN THE Onboarding_Portal SHALL display a message indicating that all employees have been assigned.

---

### Requirement 7: My Employees View

**User Story:** As an HR user, I want to see only the employees assigned to me in the Employees list, so that I am not distracted by employees managed by other HRs.

#### Acceptance Criteria

1. WHEN an authenticated HR user accesses the `/api/hr/employees` endpoint, THE Assignment_Controller SHALL return only employees whose `assigned_hr_id` equals the requesting HR's user ID.
2. WHEN an HR user views the Employees page in the frontend, THE Onboarding_Portal SHALL display only the employees returned by the scoped endpoint.
