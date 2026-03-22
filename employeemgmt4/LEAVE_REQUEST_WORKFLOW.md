# Leave Request Workflow Module

## Overview
The Leave Request Workflow module implements a complete leave management system where employees can submit leave requests and HR can review and approve/reject them. The system follows a structured 3-step process.

## Workflow Process

### Step 1: Employee Applies for Leave
Employees submit leave requests with:
- Start date
- End date  
- Leave type (optional)
- Reason

The system stores the request with status: **PENDING**

### Step 2: HR Reviews the Request
HR can:
- View all pending requests
- See employee details and leave information
- Choose to **APPROVE** or **REJECT**

### Step 3: System Updates Leave Status
- If approved: Status → **APPROVED**
- If rejected: Status → **REJECTED**
- Employee can view the updated status

## Database Schema

### leave_request Table
```sql
CREATE TABLE leave_request (
    id BIGSERIAL PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    leave_type VARCHAR(255),
    reason VARCHAR(500) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    approved_by BIGINT,
    approved_at TIMESTAMP
);
```

### Field Descriptions
| Field | Purpose |
|-------|---------|
| id | Unique leave request identifier |
| employee_id | Employee requesting leave |
| start_date | Leave start date |
| end_date | Leave end date |
| leave_type | Type of leave (Sick, Casual, Vacation, etc.) |
| reason | Reason for leave |
| status | PENDING / APPROVED / REJECTED |
| created_at | Request submission time |
| approved_by | HR user who processed the request |
| approved_at | Approval/rejection time |

## API Endpoints

### Employee Leave Request APIs

#### 1. Submit Leave Request
**POST** `/api/employee/leave/request`

**Authentication:** Required (JWT token)
**Authorization:** EMPLOYEE or HR role

**Request Body:**
```json
{
  "startDate": "2026-04-01",
  "endDate": "2026-04-03",
  "leaveType": "Sick Leave",
  "reason": "Medical appointment"
}
```

**Response:**
```json
{
  "id": 1,
  "employeeId": 123,
  "employeeName": "John Doe",
  "employeeEmail": "john.doe@company.com",
  "startDate": "2026-04-01",
  "endDate": "2026-04-03",
  "leaveType": "Sick Leave",
  "reason": "Medical appointment",
  "status": "PENDING",
  "createdAt": "2026-03-13T10:30:00",
  "approvedByName": null,
  "approvedAt": null
}
```

#### 2. Get My Leave Requests
**GET** `/api/employee/leave/my-requests`

**Authentication:** Required (JWT token)
**Authorization:** EMPLOYEE or HR role

**Response:**
```json
[
  {
    "id": 1,
    "employeeId": 123,
    "employeeName": "John Doe",
    "employeeEmail": "john.doe@company.com",
    "startDate": "2026-04-01",
    "endDate": "2026-04-03",
    "leaveType": "Sick Leave",
    "reason": "Medical appointment",
    "status": "APPROVED",
    "createdAt": "2026-03-13T10:30:00",
    "approvedByName": "HR Manager",
    "approvedAt": "2026-03-13T14:15:00"
  }
]
```

#### 3. Get Leave Request by ID
**GET** `/api/employee/leave/request/{id}`

**Authentication:** Required (JWT token)
**Authorization:** EMPLOYEE or HR role

### HR Leave Management APIs

#### 4. Get Pending Leave Requests
**GET** `/api/hr/leave/pending`

**Authentication:** Required (JWT token)
**Authorization:** HR role only

**Response:**
```json
[
  {
    "id": 2,
    "employeeId": 124,
    "employeeName": "Jane Smith",
    "employeeEmail": "jane.smith@company.com",
    "startDate": "2026-04-05",
    "endDate": "2026-04-07",
    "leaveType": "Vacation",
    "reason": "Family vacation",
    "status": "PENDING",
    "createdAt": "2026-03-13T11:00:00",
    "approvedByName": null,
    "approvedAt": null
  }
]
```

#### 5. Get All Leave Requests
**GET** `/api/hr/leave/all`

**Authentication:** Required (JWT token)
**Authorization:** HR role only

#### 6. Approve or Reject Leave Request
**PUT** `/api/hr/leave/request/{id}/approve`

**Authentication:** Required (JWT token)
**Authorization:** HR role only

**Request Body:**
```json
{
  "approved": true,
  "comments": "Approved for medical reasons"
}
```

**Response:**
```json
{
  "id": 1,
  "employeeId": 123,
  "employeeName": "John Doe",
  "employeeEmail": "john.doe@company.com",
  "startDate": "2026-04-01",
  "endDate": "2026-04-03",
  "leaveType": "Sick Leave",
  "reason": "Medical appointment",
  "status": "APPROVED",
  "createdAt": "2026-03-13T10:30:00",
  "approvedByName": "HR Manager",
  "approvedAt": "2026-03-13T14:15:00"
}
```

#### 7. Get Leave Request by ID (HR)
**GET** `/api/hr/leave/request/{id}`

**Authentication:** Required (JWT token)
**Authorization:** HR role only

## Validation Rules

### Leave Request Submission
- **Start Date**: Must be today or in the future
- **End Date**: Must be today or in the future, cannot be before start date
- **Reason**: Required, maximum 500 characters
- **Leave Type**: Optional field

### Leave Approval
- **Approved**: Required boolean field (true for approve, false for reject)
- **Comments**: Optional, maximum 500 characters

## Usage Examples

### 1. Employee Submits Leave Request
```bash
curl -X POST "http://localhost:8080/api/employee/leave/request" \
  -H "Authorization: Bearer <jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "startDate": "2026-04-01",
    "endDate": "2026-04-03",
    "leaveType": "Sick Leave",
    "reason": "Medical appointment"
  }'
```

### 2. Employee Views Their Leave Requests
```bash
curl -X GET "http://localhost:8080/api/employee/leave/my-requests" \
  -H "Authorization: Bearer <jwt-token>"
```

### 3. HR Views Pending Requests
```bash
curl -X GET "http://localhost:8080/api/hr/leave/pending" \
  -H "Authorization: Bearer <hr-jwt-token>"
```

### 4. HR Approves Leave Request
```bash
curl -X PUT "http://localhost:8080/api/hr/leave/request/1/approve" \
  -H "Authorization: Bearer <hr-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "approved": true,
    "comments": "Approved"
  }'
```

### 5. HR Rejects Leave Request
```bash
curl -X PUT "http://localhost:8080/api/hr/leave/request/1/approve" \
  -H "Authorization: Bearer <hr-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "approved": false,
    "comments": "Insufficient leave balance"
  }'
```

## Error Handling

### Common Error Responses

**400 Bad Request - Invalid Date Range**
```json
{
  "error": "Validation Failed",
  "message": "End date cannot be before start date"
}
```

**400 Bad Request - Past Date**
```json
{
  "error": "Validation Failed",
  "message": "Start date must be today or in the future"
}
```

**404 Not Found - Leave Request**
```json
{
  "error": "Not Found",
  "message": "Leave request not found with id: 123"
}
```

**409 Conflict - Already Processed**
```json
{
  "error": "Conflict",
  "message": "Leave request has already been processed"
}
```

## Security Features

### Authentication
- All endpoints require JWT authentication
- Token must be included in Authorization header: `Bearer <token>`

### Authorization
- **Employee endpoints**: Accessible by EMPLOYEE and HR roles
- **HR endpoints**: Accessible only by HR role
- Employees can only view their own leave requests
- HR can view and manage all leave requests

### Data Protection
- Employee can only submit requests for themselves (identified by JWT email)
- Leave requests are linked to employee records via employee_id
- Audit trail maintained with created_at and approved_at timestamps

## Integration Points

### With Employee Management
- Uses existing Employee entity and repository
- Links leave requests to employees via employee_id
- Retrieves employee details for display in responses

### With User Management
- Uses existing User entity for HR approver information
- Links approvals to HR users via approved_by field
- Retrieves HR user details for approval history

### With Authentication System
- Leverages existing JWT authentication
- Uses existing role-based authorization
- Integrates with existing security configuration

## Business Rules

1. **Date Validation**: End date cannot be before start date
2. **Status Management**: Only PENDING requests can be approved/rejected
3. **Audit Trail**: All requests maintain creation and approval timestamps
4. **Role Separation**: Clear separation between employee and HR functions
5. **Data Integrity**: All requests must be linked to valid employees

## Future Enhancements

1. **Leave Balance Management**: Track and validate available leave days
2. **Email Notifications**: Notify employees of approval/rejection decisions
3. **Leave Types Configuration**: Configurable leave types with different rules
4. **Bulk Operations**: Allow HR to process multiple requests at once
5. **Reporting**: Generate leave reports and analytics
6. **Calendar Integration**: Show leave requests on calendar view
7. **Delegation**: Allow managers to approve requests for their team members
8. **Leave Policies**: Implement company-specific leave policies and rules