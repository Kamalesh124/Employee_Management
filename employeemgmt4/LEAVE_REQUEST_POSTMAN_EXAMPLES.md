# Leave Request Workflow - Postman Testing Examples

## Prerequisites
1. Start the Spring Boot application
2. Have both EMPLOYEE and HR user accounts created
3. Ensure employee records exist for the users
4. Get JWT tokens for both employee and HR users

## Authentication Setup

### 1. Login as Employee
```
POST http://localhost:8080/auth/login
Content-Type: application/json

{
  "email": "john.doe@company.com",
  "password": "password123"
}
```

### 2. Login as HR
```
POST http://localhost:8080/auth/login
Content-Type: application/json

{
  "email": "hr.manager@company.com",
  "password": "hrpassword123"
}
```

Save both tokens for use in subsequent requests.

## Employee Leave Request Tests

### 3. Submit Leave Request
```
POST http://localhost:8080/api/employee/leave/request
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json

{
  "startDate": "2026-04-01",
  "endDate": "2026-04-03",
  "leaveType": "Sick Leave",
  "reason": "Medical appointment"
}
```

**Expected Response:**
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

### 4. Submit Another Leave Request (Different Type)
```
POST http://localhost:8080/api/employee/leave/request
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json

{
  "startDate": "2026-05-15",
  "endDate": "2026-05-20",
  "leaveType": "Vacation",
  "reason": "Family vacation to the mountains"
}
```

### 5. Submit Leave Request Without Leave Type
```
POST http://localhost:8080/api/employee/leave/request
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json

{
  "startDate": "2026-06-10",
  "endDate": "2026-06-12",
  "reason": "Personal work"
}
```

### 6. Get My Leave Requests
```
GET http://localhost:8080/api/employee/leave/my-requests
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json
```

**Expected Response:**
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
    "status": "PENDING",
    "createdAt": "2026-03-13T10:30:00",
    "approvedByName": null,
    "approvedAt": null
  },
  {
    "id": 2,
    "employeeId": 123,
    "employeeName": "John Doe",
    "employeeEmail": "john.doe@company.com",
    "startDate": "2026-05-15",
    "endDate": "2026-05-20",
    "leaveType": "Vacation",
    "reason": "Family vacation to the mountains",
    "status": "PENDING",
    "createdAt": "2026-03-13T10:35:00",
    "approvedByName": null,
    "approvedAt": null
  }
]
```

### 7. Get Specific Leave Request
```
GET http://localhost:8080/api/employee/leave/request/1
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json
```

## HR Leave Management Tests

### 8. Get Pending Leave Requests
```
GET http://localhost:8080/api/hr/leave/pending
Authorization: Bearer <hr-jwt-token>
Content-Type: application/json
```

**Expected Response:**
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
    "status": "PENDING",
    "createdAt": "2026-03-13T10:30:00",
    "approvedByName": null,
    "approvedAt": null
  }
]
```

### 9. Get All Leave Requests
```
GET http://localhost:8080/api/hr/leave/all
Authorization: Bearer <hr-jwt-token>
Content-Type: application/json
```

### 10. Approve Leave Request
```
PUT http://localhost:8080/api/hr/leave/request/1/approve
Authorization: Bearer <hr-jwt-token>
Content-Type: application/json

{
  "approved": true,
  "comments": "Approved for medical reasons"
}
```

**Expected Response:**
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

### 11. Reject Leave Request
```
PUT http://localhost:8080/api/hr/leave/request/2/approve
Authorization: Bearer <hr-jwt-token>
Content-Type: application/json

{
  "approved": false,
  "comments": "Insufficient leave balance for vacation"
}
```

### 12. Get Leave Request Details (HR)
```
GET http://localhost:8080/api/hr/leave/request/1
Authorization: Bearer <hr-jwt-token>
Content-Type: application/json
```

## Error Testing Scenarios

### 13. Test Invalid Date Range (End Before Start)
```
POST http://localhost:8080/api/employee/leave/request
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json

{
  "startDate": "2026-04-05",
  "endDate": "2026-04-01",
  "leaveType": "Sick Leave",
  "reason": "Invalid date range test"
}
```

**Expected Response:** 400 Bad Request
```json
{
  "error": "Validation Failed",
  "message": "End date cannot be before start date"
}
```

### 14. Test Past Date
```
POST http://localhost:8080/api/employee/leave/request
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json

{
  "startDate": "2026-01-01",
  "endDate": "2026-01-03",
  "leaveType": "Sick Leave",
  "reason": "Past date test"
}
```

**Expected Response:** 400 Bad Request

### 15. Test Missing Reason
```
POST http://localhost:8080/api/employee/leave/request
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json

{
  "startDate": "2026-04-01",
  "endDate": "2026-04-03",
  "leaveType": "Sick Leave"
}
```

**Expected Response:** 400 Bad Request

### 16. Test Reason Too Long
```
POST http://localhost:8080/api/employee/leave/request
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json

{
  "startDate": "2026-04-01",
  "endDate": "2026-04-03",
  "leaveType": "Sick Leave",
  "reason": "This is a very long reason that exceeds the maximum allowed length of 500 characters. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. This should definitely exceed 500 characters now and trigger a validation error."
}
```

**Expected Response:** 400 Bad Request

### 17. Test Employee Accessing HR Endpoints
```
GET http://localhost:8080/api/hr/leave/pending
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json
```

**Expected Response:** 403 Forbidden

### 18. Test Processing Already Processed Request
First approve a request, then try to approve it again:
```
PUT http://localhost:8080/api/hr/leave/request/1/approve
Authorization: Bearer <hr-jwt-token>
Content-Type: application/json

{
  "approved": true,
  "comments": "Second approval attempt"
}
```

**Expected Response:** 400 Bad Request
```json
{
  "error": "Conflict",
  "message": "Leave request has already been processed"
}
```

### 19. Test Non-existent Leave Request
```
GET http://localhost:8080/api/employee/leave/request/999
Authorization: Bearer <employee-jwt-token>
Content-Type: application/json
```

**Expected Response:** 404 Not Found

### 20. Test Without Authentication
```
GET http://localhost:8080/api/employee/leave/my-requests
Content-Type: application/json
```

**Expected Response:** 401 Unauthorized

## Postman Collection Setup

### Environment Variables
Create a Postman environment with these variables:
- `baseUrl`: `http://localhost:8080`
- `employeeToken`: (set after employee login)
- `hrToken`: (set after HR login)

### Collection Structure
1. **Authentication**
   - Employee Login
   - HR Login

2. **Employee Leave Requests**
   - Submit Leave Request
   - Submit Leave Request (No Type)
   - Get My Requests
   - Get Request by ID

3. **HR Leave Management**
   - Get Pending Requests
   - Get All Requests
   - Approve Request
   - Reject Request
   - Get Request Details

4. **Error Testing**
   - Invalid Date Range
   - Past Date
   - Missing Reason
   - Reason Too Long
   - Unauthorized Access
   - Already Processed
   - Non-existent Request

### Pre-request Scripts
For employee requests:
```javascript
pm.request.headers.add({
    key: 'Authorization',
    value: 'Bearer ' + pm.environment.get('employeeToken')
});
```

For HR requests:
```javascript
pm.request.headers.add({
    key: 'Authorization',
    value: 'Bearer ' + pm.environment.get('hrToken')
});
```

### Test Scripts
For login requests to save tokens:
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    if (pm.request.url.toString().includes('employee')) {
        pm.environment.set('employeeToken', response.token);
    } else {
        pm.environment.set('hrToken', response.token);
    }
}
```

## Complete Workflow Test

### Test the Complete Leave Request Workflow:

1. **Employee submits leave request** → Status: PENDING
2. **HR views pending requests** → Sees the request
3. **HR approves the request** → Status: APPROVED
4. **Employee views their requests** → Sees approved status

### Verification Checklist

- [ ] Employee can submit leave requests
- [ ] Leave requests are created with PENDING status
- [ ] Employee can view their own requests
- [ ] HR can view all pending requests
- [ ] HR can view all requests (pending, approved, rejected)
- [ ] HR can approve leave requests
- [ ] HR can reject leave requests
- [ ] Approved requests show approver name and timestamp
- [ ] Date validation works (end date after start date)
- [ ] Past date validation works
- [ ] Reason field validation works
- [ ] Already processed requests cannot be modified
- [ ] Role-based access control works
- [ ] Authentication is required for all endpoints