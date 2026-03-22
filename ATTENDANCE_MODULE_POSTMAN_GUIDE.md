# Attendance Module - Postman Testing Guide

## Overview

This guide provides detailed instructions for testing the Attendance Module using Postman. The system includes employee attendance tracking and HR anomaly detection features.

## Prerequisites

1. **Services Running:**
   - Spring Boot Application: `http://localhost:8086`
   - FastAPI AI Service: `http://127.0.0.1:8083`
   - PostgreSQL Database: `localhost:5432/employeedb`

2. **Postman Setup:**
   - Install Postman
   - Create a new collection called "Attendance System"

## Base URLs

- **Spring Boot API**: `http://localhost:8086`
- **FastAPI AI Service**: `http://127.0.0.1:8083`

---

## 1. Authentication Setup

### 1.1 Employee Signup

**Endpoint:** `POST /auth/signup`

**URL:** `http://localhost:8086/auth/signup`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
    "name": "John Doe",
    "email": "john.doe@company.com",
    "password": "password123",
    "role": "EMPLOYEE",
    "department": "Engineering",
    "jobTitle": "Software Developer",
    "phoneNumber": "+1234567890"
}
```

**Expected Response (200 OK):**
```
User registered successfully and employee profile created
```

### 1.2 HR User Signup

**Endpoint:** `POST /auth/signup`

**URL:** `http://localhost:8086/auth/signup`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
    "name": "Jane Smith",
    "email": "jane.smith@company.com",
    "password": "password123",
    "role": "HR"
}
```

**Expected Response (200 OK):**
```
User registered successfully
```

### 1.3 Employee Login

**Endpoint:** `POST /auth/login`

**URL:** `http://localhost:8086/auth/login`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
    "email": "john.doe@company.com",
    "password": "password123"
}
```

**Expected Response (200 OK):**
```json
{
    "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJqb2huLmRvZUBjb21wYW55LmNvbSIsInJvbGUiOiJFTVBMT1lFRSIsImlhdCI6MTcxMDQxNzIwMCwiZXhwIjoxNzEwNTAzNjAwfQ..."
}
```

**⚠️ Important:** Copy the token value for use in subsequent requests.

### 1.4 HR Login

**Endpoint:** `POST /auth/login`

**URL:** `http://localhost:8086/auth/login`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
    "email": "jane.smith@company.com",
    "password": "password123"
}
```

**Expected Response (200 OK):**
```json
{
    "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJqYW5lLnNtaXRoQGNvbXBhbnkuY29tIiwicm9sZSI6IkhSIiwiaWF0IjoxNzEwNDE3MjAwLCJleHAiOjE3MTA1MDM2MDB9..."
}
```

---

## 2. Employee Attendance Operations

### 2.1 Check-in

**Endpoint:** `POST /employee/attendance/checkin`

**URL:** `http://localhost:8086/employee/attendance/checkin`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer YOUR_EMPLOYEE_TOKEN_HERE
```

**Body:** None (Empty)

**Expected Response (200 OK):**
```json
{
    "attendanceId": 1,
    "employeeId": 2,
    "date": "2026-03-14",
    "checkInTime": "09:15:30.123456",
    "status": "CHECKED_IN",
    "message": "Check-in successful"
}
```

**Possible Errors:**
- `400 Bad Request`: Already checked in today
- `401 Unauthorized`: Invalid or missing token
- `400 Bad Request`: Employee not found

### 2.2 Check-out

**Endpoint:** `POST /employee/attendance/checkout`

**URL:** `http://localhost:8086/employee/attendance/checkout`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer YOUR_EMPLOYEE_TOKEN_HERE
```

**Body:** None (Empty)

**Expected Response (200 OK):**
```json
{
    "attendanceId": 1,
    "employeeId": 2,
    "date": "2026-03-14",
    "checkInTime": "09:15:30.123456",
    "checkOutTime": "17:45:20.654321",
    "workDuration": "08:29",
    "overtime": "00:29",
    "lateBy": "00:15",
    "earlyBy": "00:00",
    "status": "COMPLETED",
    "message": "Check-out successful"
}
```

**Possible Errors:**
- `400 Bad Request`: No active check-in found for today
- `401 Unauthorized`: Invalid or missing token

### 2.3 Attendance History

**Endpoint:** `GET /employee/attendance/history`

**URL:** `http://localhost:8086/employee/attendance/history`

**Headers:**
```
Authorization: Bearer YOUR_EMPLOYEE_TOKEN_HERE
```

**Query Parameters (Optional):**
- `startDate`: Start date (YYYY-MM-DD format)
- `endDate`: End date (YYYY-MM-DD format)

**Example with Parameters:**
```
http://localhost:8086/employee/attendance/history?startDate=2026-03-01&endDate=2026-03-31
```

**Expected Response (200 OK):**
```json
[
    {
        "attendanceId": 1,
        "date": "2026-03-14",
        "checkIn": "09:15:30",
        "checkOut": "17:45:20",
        "workDuration": "08:29",
        "overtime": "00:29",
        "lateBy": "00:15",
        "earlyBy": "00:00",
        "status": "COMPLETED"
    },
    {
        "attendanceId": 2,
        "date": "2026-03-13",
        "checkIn": "09:00:00",
        "checkOut": "17:30:00",
        "workDuration": "08:30",
        "overtime": "00:30",
        "lateBy": "00:00",
        "earlyBy": "00:00",
        "status": "COMPLETED"
    }
]
```

---

## 3. HR Anomaly Detection

### 3.1 Manual Anomaly Analysis

**Endpoint:** `POST /hr/attendance/anomaly-check`

**URL:** `http://localhost:8086/hr/attendance/anomaly-check`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer YOUR_HR_TOKEN_HERE
```

**Body (JSON):**
```json
{
    "startDate": "2026-03-01",
    "endDate": "2026-03-14"
}
```

**Expected Response (200 OK):**
```json
[
    {
        "employee": "John Doe",
        "date": "2026-03-14",
        "status": "ANOMALY",
        "riskScore": 0.82
    },
    {
        "employee": "Jane Doe",
        "date": "2026-03-13",
        "status": "NORMAL",
        "riskScore": 0.15
    }
]
```

**Possible Errors:**
- `400 Bad Request`: Invalid date range
- `403 Forbidden`: Insufficient permissions (not HR role)
- `401 Unauthorized`: Invalid or missing token

### 3.2 Quick Anomaly Analysis (Last 7 Days)

**Endpoint:** `GET /hr/attendance/anomaly-check/quick`

**URL:** `http://localhost:8086/hr/attendance/anomaly-check/quick`

**Headers:**
```
Authorization: Bearer YOUR_HR_TOKEN_HERE
```

**Body:** None

**Expected Response (200 OK):**
```json
[
    {
        "employee": "John Doe",
        "date": "2026-03-14",
        "status": "ANOMALY",
        "riskScore": 0.82
    }
]
```

---

## 4. FastAPI AI Service Testing (Optional)

### 4.1 Health Check

**Endpoint:** `GET /health`

**URL:** `http://127.0.0.1:8083/health`

**Headers:** None

**Expected Response (200 OK):**
```json
{
    "status": "healthy",
    "model_loaded": true,
    "timestamp": "2026-03-14T13:45:30.123456"
}
```

### 4.2 Direct AI Prediction

**Endpoint:** `POST /predict`

**URL:** `http://127.0.0.1:8083/predict`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
    "attendance_data": [
        {
            "emp_name": "John Doe",
            "date": "2026-03-14",
            "in_time": "09:20",
            "out_time": "17:30",
            "work_dur": "08:10",
            "ot": "00:00",
            "late_by": "00:20",
            "early_by": "00:00"
        }
    ]
}
```

**Expected Response (200 OK):**
```json
[
    {
        "employee": "John Doe",
        "anomaly": false,
        "risk_score": 0.234
    }
]
```

---

## 5. Complete Testing Workflow

### Step 1: Setup Users
1. Create Employee account using signup
2. Create HR account using signup
3. Login as Employee and save token
4. Login as HR and save token

### Step 2: Employee Daily Operations
1. Employee check-in (morning)
2. Employee check-out (evening)
3. View attendance history

### Step 3: HR Analysis
1. Trigger anomaly analysis for date range
2. Review anomaly results
3. Use quick analysis for recent data

### Step 4: Multiple Days Testing
1. Repeat employee operations for multiple days
2. Create varied attendance patterns:
   - Normal days (9 AM - 5:30 PM)
   - Late arrivals (10 AM - 6 PM)
   - Early departures (9 AM - 4 PM)
   - Short days (11 AM - 3 PM) - Should trigger anomalies

---

## 6. Postman Collection Setup

### Environment Variables
Create a Postman environment with these variables:

```
base_url: http://localhost:8086
ai_url: http://127.0.0.1:8083
employee_token: {{employee_token}}
hr_token: {{hr_token}}
```

### Pre-request Scripts
For authenticated requests, add this pre-request script:

```javascript
// For employee endpoints
pm.request.headers.add({
    key: 'Authorization',
    value: 'Bearer ' + pm.environment.get('employee_token')
});

// For HR endpoints
pm.request.headers.add({
    key: 'Authorization', 
    value: 'Bearer ' + pm.environment.get('hr_token')
});
```

### Tests Scripts
Add these test scripts to validate responses:

```javascript
// Test for successful response
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

// Test for JSON response
pm.test("Response is JSON", function () {
    pm.response.to.be.json;
});

// Save token from login response
if (pm.response.json().token) {
    pm.environment.set("employee_token", pm.response.json().token);
}
```

---

## 7. Common Issues and Solutions

### Issue 1: 401 Unauthorized
**Solution:** Ensure the Authorization header includes "Bearer " prefix before the token.

### Issue 2: 403 Forbidden
**Solution:** Check that the user has the correct role (EMPLOYEE for attendance operations, HR for anomaly analysis).

### Issue 3: 400 Bad Request - Already checked in
**Solution:** Either check out first or test with a different date.

### Issue 4: AI Service Connection Error
**Solution:** Verify FastAPI service is running on port 8083.

### Issue 5: Database Connection Error
**Solution:** Ensure PostgreSQL is running and the database exists.

---

## 8. Sample Test Data

### Multiple Employees for Testing
```json
// Employee 1 - Normal Pattern
{
    "name": "Alice Johnson",
    "email": "alice.johnson@company.com",
    "password": "password123",
    "role": "EMPLOYEE"
}

// Employee 2 - Irregular Pattern  
{
    "name": "Bob Wilson",
    "email": "bob.wilson@company.com", 
    "password": "password123",
    "role": "EMPLOYEE"
}

// Employee 3 - Problematic Pattern
{
    "name": "Charlie Brown",
    "email": "charlie.brown@company.com",
    "password": "password123", 
    "role": "EMPLOYEE"
}
```

### Test Scenarios
1. **Normal Employee**: Regular 9-5:30 schedule
2. **Late Employee**: Consistently arrives 30+ minutes late
3. **Early Leaver**: Leaves 1+ hours early regularly
4. **Irregular Employee**: Highly variable schedule
5. **Absent Employee**: Frequent no-shows or very short days

This comprehensive guide should help you thoroughly test all aspects of the attendance module using Postman.