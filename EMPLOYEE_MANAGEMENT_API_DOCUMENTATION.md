# Employee Management System - Complete API Documentation

# Employee Management System - Complete API Documentation

## 🚨 FRONTEND-BACKEND INTEGRATION STATUS

### ✅ **FIXED Issues:**
1. **API Endpoints**: Updated all frontend API calls to match backend endpoints
2. **CORS Configuration**: Added comprehensive CORS support with credentials
3. **Authentication Flow**: Fixed JWT token handling and user data extraction
4. **Leave Management**: Corrected endpoints for employee vs HR leave operations
5. **Employee Management**: Updated to use HR-specific endpoints
6. **Attendance System**: Fixed response handling and field mapping

### 🔧 **Key Changes Made:**
- **API Service** (`frontend/src/services/api.js`): Complete rewrite with correct endpoints
- **Login Component**: Fixed token extraction and user data handling
- **Dashboard**: Added role-based API calls (HR vs Employee)
- **Leave Requests**: Updated to use employee-specific endpoints
- **Attendance**: Fixed response field mapping
- **CORS**: Added global configuration with credentials support

### 🧪 **Testing:**
- Added API Test page at `/api-test` to verify all connections
- Navigate to `http://localhost:5173/api-test` after login to test APIs

### 🔐 **First Time Setup:**
1. **Navigate to Signup**: Go to `http://localhost:5173/signup`
2. **Create HR Account**: 
   - Name: Your Name
   - Email: hr@yourcompany.com
   - Password: password123 (or your choice)
   - Role: HR Manager
3. **Create Employee Account**:
   - Name: Employee Name
   - Email: emp@yourcompany.com  
   - Password: password123
   - Role: Employee
   - Department: Engineering (or your choice)
   - Job Title: Software Developer
   - Phone: +1234567890

### 📋 **Test Accounts Created:**
- **HR Account**: hr@test.com / password123
- **Employee Account**: emp@test.com / password123

### 🎯 **Complete Feature Set:**

#### **For HR Users:**
- **Dashboard**: Overview with stats, charts, recent activity
- **Employee Management**: Add, edit, delete, search employees
- **Leave Management**: View all requests, approve/reject with comments
- **Analytics**: AI-powered department analysis, performance prediction, attendance anomalies
- **Attendance Monitoring**: View anomalies, get AI alerts

#### **For Employee Users:**
- **Dashboard**: Personal overview and quick actions
- **Profile Management**: View and edit personal information
- **Attendance**: Check-in/out, view history
- **Leave Requests**: Submit requests, track status
- **Performance Metrics**: View ratings and attendance rate

#### **AI Integration:**
- **Department AI** (Port 8081): Productivity analysis and insights
- **Performance AI** (Port 8082): Employee performance prediction
- **Attendance AI** (Port 8083): Anomaly detection and alerts

### 🔧 **Additional Features Added:**
- **Profile Page**: Complete employee profile management
- **HR Leave Management**: Dedicated page for HR to manage all leave requests
- **API Test Page**: Debug and verify all API connections
- **Role-based Navigation**: Different menu items for HR vs Employee
- **Comprehensive Error Handling**: User-friendly error messages
- **Real-time Updates**: Automatic data refresh after actions

## Table of Contents
1. [Authentication & Authorization](#authentication--authorization)
2. [Base Configuration](#base-configuration)
3. [Authentication Endpoints](#authentication-endpoints)
4. [Employee Management (HR)](#employee-management-hr)
5. [Employee Profile Management](#employee-profile-management)
6. [Attendance Management](#attendance-management)
7. [Leave Management](#leave-management)
8. [AI-Powered Analytics](#ai-powered-analytics)
9. [Error Handling](#error-handling)
10. [Frontend Integration Guide](#frontend-integration-guide)

---

## Authentication & Authorization

### JWT Token Authentication
- **Token Type**: Bearer Token
- **Header**: `Authorization: Bearer <jwt_token>`
- **Token Expiration**: Configurable (check with backend team)

### User Roles
- **EMPLOYEE**: Basic employee access
- **HR**: Human Resources access

### Security Notes
- All endpoints (except auth) require JWT token
- Role-based access control implemented
- Tokens are obtained via login endpoint

---

## Base Configuration

### Server Details
- **Base URL**: `http://localhost:8086`
- **Database**: PostgreSQL (localhost:5432/employeedb)
- **AI Services**:
  - Department AI: `http://127.0.0.1:8081`
  - Employee Performance AI: `http://127.0.0.1:8082`
  - Attendance AI: `http://127.0.0.1:8083`

### CORS Configuration
- **Allowed Origins**: 
  - `http://localhost:5173` (Vite default)
  - `http://127.0.0.1:5173`
  - `http://localhost:3000` (React default)
  - `http://127.0.0.1:3000`
- **Allowed Methods**: GET, POST, PUT, PATCH, DELETE, OPTIONS
- **Credentials**: Supported (required for JWT tokens)
- **Preflight Cache**: 1 hour

### Content Type
- **Request**: `application/json`
- **Response**: `application/json`

---

## Authentication Endpoints

### 1. User Registration
**Endpoint**: `POST /auth/signup`
**Access**: Public
**Description**: Register a new user (HR/Employee)

#### Request Body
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

#### Response
```json
{
  "message": "User registered successfully and employee profile created"
}
```

#### Validation Rules
- `name`: Required, not blank
- `email`: Required, valid email format
- `password`: Required, minimum 6 characters
- `role`: Required (HR, EMPLOYEE)
- `department`, `jobTitle`, `phoneNumber`: Optional (used when role is EMPLOYEE)

---

### 2. User Login
**Endpoint**: `POST /auth/login`
**Access**: Public
**Description**: Authenticate user and receive JWT token

#### Request Body
```json
{
  "email": "john.doe@company.com",
  "password": "password123"
}
```

#### Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Error Response
```json
{
  "token": "Error: Invalid credentials"
}
```

---

## Employee Management (HR)

**Base Path**: `/api/hr/employees`
**Required Role**: HR
**Authentication**: Required

### 1. Create Employee
**Endpoint**: `POST /api/hr/employees`

#### Request Body
```json
{
  "name": "Jane Smith",
  "email": "jane.smith@company.com",
  "department": "Marketing",
  "role": "Manager",
  "status": "ACTIVE",
  "phoneNumber": "+1234567891",
  "address": "123 Main St, City, State",
  "jobTitle": "Marketing Manager",
  "performanceRating": 4.5,
  "attendanceRate": 95.0
}
```

#### Response
```json
{
  "id": 1,
  "name": "Jane Smith",
  "email": "jane.smith@company.com",
  "department": "Marketing",
  "role": "Manager",
  "status": "ACTIVE",
  "phoneNumber": "+1234567891",
  "address": "123 Main St, City, State",
  "jobTitle": "Marketing Manager",
  "performanceRating": 4.5,
  "attendanceRate": 95.0,
  "userId": 2
}
```

---

### 2. Get All Employees (with Filtering)
**Endpoint**: `GET /api/hr/employees`

#### Query Parameters
- `department`: Filter by department
- `role`: Filter by role
- `status`: Filter by status

#### Example Request
```
GET /api/hr/employees?department=Engineering&status=ACTIVE
```

#### Response
```json
[
  {
    "id": 1,
    "name": "Jane Smith",
    "email": "jane.smith@company.com",
    "department": "Marketing",
    "role": "Manager",
    "status": "ACTIVE",
    "phoneNumber": "+1234567891",
    "address": "123 Main St, City, State",
    "jobTitle": "Marketing Manager",
    "performanceRating": 4.5,
    "attendanceRate": 95.0,
    "userId": 2
  }
]
```

---

### 3. Get Employee by ID
**Endpoint**: `GET /api/hr/employees/{id}`

#### Response
```json
{
  "id": 1,
  "name": "Jane Smith",
  "email": "jane.smith@company.com",
  "department": "Marketing",
  "role": "Manager",
  "status": "ACTIVE",
  "phoneNumber": "+1234567891",
  "address": "123 Main St, City, State",
  "jobTitle": "Marketing Manager",
  "performanceRating": 4.5,
  "attendanceRate": 95.0,
  "userId": 2
}
```

---

### 4. Get Employee by Email
**Endpoint**: `GET /api/hr/employees/email/{email}`

#### Example Request
```
GET /api/hr/employees/email/jane.smith@company.com
```

#### Response
Same as Get Employee by ID

---

### 5. Update Employee
**Endpoint**: `PUT /api/hr/employees/{id}`

#### Request Body
```json
{
  "department": "Engineering",
  "role": "Senior Manager",
  "status": "ACTIVE",
  "phoneNumber": "+1234567892",
  "address": "456 Oak St, City, State",
  "jobTitle": "Senior Engineering Manager",
  "performanceRating": 4.8,
  "attendanceRate": 97.0
}
```

#### Response
Updated employee object (same structure as create response)

---

### 6. Update Employee Performance
**Endpoint**: `PATCH /api/hr/employees/{id}/performance`

#### Query Parameters
- `performanceRating`: Required (0.0 - 5.0)
- `attendanceRate`: Optional (0.0 - 100.0)

#### Example Request
```
PATCH /api/hr/employees/1/performance?performanceRating=4.2&attendanceRate=93.5
```

#### Response
Updated employee object

---

### 7. Delete Employee
**Endpoint**: `DELETE /api/hr/employees/{id}`

#### Response
```json
{
  "message": "Employee deleted successfully"
}
```

---

## Employee Profile Management

**Base Path**: `/api/employee`
**Required Role**: EMPLOYEE or HR
**Authentication**: Required

### 1. Get Employee Profile
**Endpoint**: `GET /api/employee/profile`
**Description**: Get current user's profile (extracted from JWT token)

#### Response
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john.doe@company.com",
  "department": "Engineering",
  "role": "Developer",
  "jobTitle": "Software Developer",
  "phoneNumber": "+1234567890",
  "address": "123 Main St, City, State",
  "status": "ACTIVE",
  "performanceRating": 4.2,
  "attendanceRate": 92.5
}
```

---

### 2. Update Employee Profile
**Endpoint**: `PUT /api/employee/update-profile`
**Description**: Update current user's profile (limited fields)

#### Request Body
```json
{
  "phoneNumber": "+1234567899",
  "address": "789 Pine St, City, State"
}
```

#### Validation Rules
- `phoneNumber`: Must be 10-15 digits, can include +
- `address`: Maximum 500 characters

#### Response
Updated profile object (same structure as get profile)

---

## Attendance Management

### Employee Attendance Endpoints

**Base Path**: `/employee/attendance`
**Required Role**: EMPLOYEE
**Authentication**: Required

#### 1. Check In
**Endpoint**: `POST /employee/attendance/checkin`
**Description**: Record employee check-in (employee ID extracted from JWT)

#### Request Body
None (employee identified from JWT token)

#### Response
```json
{
  "attendanceId": 1,
  "employeeId": 1,
  "date": "2024-03-15",
  "checkInTime": "09:00:00",
  "status": "ON_TIME",
  "message": "Check-in successful"
}
```

---

#### 2. Check Out
**Endpoint**: `POST /employee/attendance/checkout`
**Description**: Record employee check-out

#### Request Body
None (employee identified from JWT token)

#### Response
```json
{
  "attendanceId": 1,
  "employeeId": 1,
  "date": "2024-03-15",
  "checkInTime": "09:00:00",
  "checkOutTime": "17:30:00",
  "workDuration": "8h 30m",
  "overtime": "30m",
  "lateBy": "0m",
  "earlyBy": "0m",
  "status": "COMPLETED",
  "message": "Check-out successful"
}
```

---

#### 3. Get Attendance History
**Endpoint**: `GET /employee/attendance/history`
**Description**: Get employee's attendance history

#### Query Parameters
- `startDate`: Optional (ISO date format: YYYY-MM-DD)
- `endDate`: Optional (ISO date format: YYYY-MM-DD)
- Default: Last 30 days if dates not provided

#### Example Request
```
GET /employee/attendance/history?startDate=2024-03-01&endDate=2024-03-15
```

#### Response
```json
[
  {
    "attendanceId": 1,
    "date": "2024-03-15",
    "checkIn": "09:00:00",
    "checkOut": "17:30:00",
    "workDuration": "8h 30m",
    "overtime": "30m",
    "lateBy": "0m",
    "earlyBy": "0m",
    "status": "COMPLETED"
  },
  {
    "attendanceId": 2,
    "date": "2024-03-14",
    "checkIn": "09:15:00",
    "checkOut": "17:00:00",
    "workDuration": "7h 45m",
    "overtime": "0m",
    "lateBy": "15m",
    "earlyBy": "30m",
    "status": "COMPLETED"
  }
]
```

---

### HR Attendance Endpoints

**Base Path**: `/hr/attendance`
**Required Role**: HR
**Authentication**: Required

#### 1. Analyze Attendance Anomalies
**Endpoint**: `POST /hr/attendance/anomaly-check`
**Description**: Analyze attendance patterns for anomalies using AI

#### Request Body
```json
{
  "startDate": "2024-03-01",
  "endDate": "2024-03-15"
}
```

#### Validation Rules
- Both dates are required
- Start date cannot be after end date
- Analysis period cannot exceed 3 months
- Start date cannot be more than 3 months in the past

#### Response
```json
[
  {
    "employee": "John Doe",
    "date": "2024-03-10",
    "status": "ANOMALY",
    "riskScore": 0.85
  },
  {
    "employee": "Jane Smith",
    "date": "2024-03-12",
    "status": "NORMAL",
    "riskScore": 0.15
  }
]
```

---

#### 2. Quick Anomaly Check
**Endpoint**: `GET /hr/attendance/anomaly-check/quick`
**Description**: Quick anomaly analysis for last 7 days

#### Request Body
None

#### Response
Same structure as anomaly check endpoint

---

## Leave Management

### Employee Leave Endpoints

**Base Path**: `/api/employee/leave`
**Required Role**: EMPLOYEE or HR
**Authentication**: Required

#### 1. Submit Leave Request
**Endpoint**: `POST /api/employee/leave/request`

#### Request Body
```json
{
  "startDate": "2024-03-20",
  "endDate": "2024-03-22",
  "leaveType": "VACATION",
  "reason": "Family vacation"
}
```

#### Validation Rules
- `startDate`: Required, must be today or future date
- `endDate`: Required, must be today or future date
- `reason`: Required, maximum 500 characters

#### Response
```json
{
  "id": 1,
  "employeeId": 1,
  "employeeName": "John Doe",
  "employeeEmail": "john.doe@company.com",
  "startDate": "2024-03-20",
  "endDate": "2024-03-22",
  "leaveType": "VACATION",
  "reason": "Family vacation",
  "status": "PENDING",
  "createdAt": "2024-03-15T10:30:00",
  "approvedByName": null,
  "approvedAt": null
}
```

---

#### 2. Get My Leave Requests
**Endpoint**: `GET /api/employee/leave/my-requests`
**Description**: Get current employee's leave requests

#### Response
```json
[
  {
    "id": 1,
    "employeeId": 1,
    "employeeName": "John Doe",
    "employeeEmail": "john.doe@company.com",
    "startDate": "2024-03-20",
    "endDate": "2024-03-22",
    "leaveType": "VACATION",
    "reason": "Family vacation",
    "status": "PENDING",
    "createdAt": "2024-03-15T10:30:00",
    "approvedByName": null,
    "approvedAt": null
  }
]
```

---

#### 3. Get Leave Request by ID
**Endpoint**: `GET /api/employee/leave/request/{id}`

#### Response
Single leave request object (same structure as above)

---

### HR Leave Management Endpoints

**Base Path**: `/api/hr/leave`
**Required Role**: HR
**Authentication**: Required

#### 1. Get Pending Leave Requests
**Endpoint**: `GET /api/hr/leave/pending`

#### Response
Array of leave request objects with status "PENDING"

---

#### 2. Get All Leave Requests
**Endpoint**: `GET /api/hr/leave/all`

#### Response
Array of all leave request objects

---

#### 3. Get Leave Request by ID
**Endpoint**: `GET /api/hr/leave/request/{id}`

#### Response
Single leave request object

---

#### 4. Approve/Reject Leave Request
**Endpoint**: `PUT /api/hr/leave/request/{id}/approve`

#### Request Body
```json
{
  "approved": true,
  "comments": "Approved for vacation"
}
```

#### Validation Rules
- `approved`: Required boolean
- `comments`: Optional, maximum 500 characters

#### Response
```json
{
  "id": 1,
  "employeeId": 1,
  "employeeName": "John Doe",
  "employeeEmail": "john.doe@company.com",
  "startDate": "2024-03-20",
  "endDate": "2024-03-22",
  "leaveType": "VACATION",
  "reason": "Family vacation",
  "status": "APPROVED",
  "createdAt": "2024-03-15T10:30:00",
  "approvedByName": "HR Manager",
  "approvedAt": "2024-03-16T14:20:00"
}
```

---

## AI-Powered Analytics

### Attendance AI Analytics

**Base Path**: `/api/hr/ai/attendance`
**Required Role**: HR
**Authentication**: Required

#### 1. Predict Attendance Anomaly
**Endpoint**: `POST /api/hr/ai/attendance/predict`

#### Request Body
```json
{
  "emp_name": "John Doe",
  "date": "2024-03-15",
  "in_time": "09:15",
  "out_time": "17:00",
  "work_dur": "7h 45m",
  "ot": "0h",
  "late_by": "15m",
  "early_by": "30m"
}
```

#### Response
```json
{
  "emp_name": "John Doe",
  "date": "2024-03-15",
  "status": "ANOMALY",
  "risk_score": 0.75,
  "features": {
    "late_minutes": 15,
    "early_leave_minutes": 30,
    "work_hours": 7.75
  }
}
```

---

#### 2. Get HR Alerts
**Endpoint**: `GET /api/hr/ai/attendance/hr-alerts`

#### Response
```json
{
  "total_alerts": 5,
  "employees": [
    {
      "emp_name": "John Doe",
      "anomaly_count": 3
    },
    {
      "emp_name": "Jane Smith",
      "anomaly_count": 2
    }
  ]
}
```

---

#### 3. Get Attendance Statistics
**Endpoint**: `GET /api/hr/ai/attendance/stats`

#### Response
```json
{
  "total_records": 1000,
  "total_employees": 50,
  "anomalous_records": 75,
  "normal_records": 925,
  "anomaly_rate": 7.5
}
```

---

### Employee Performance AI

**Base Path**: `/api/hr/ai/employee_perform`
**Required Role**: HR
**Authentication**: Required

#### 1. Predict Employee Performance
**Endpoint**: `POST /api/hr/ai/employee_perform/predict-performance`

#### Request Body
```json
{
  "Department": "Engineering",
  "Gender": "Male",
  "Age": 28,
  "Job_Title": "Software Developer",
  "Years_At_Company": 3,
  "Education_Level": "Bachelor's",
  "Monthly_Salary": 5000.0,
  "Work_Hours_Per_Week": 40,
  "Projects_Handled": 5,
  "Overtime_Hours": 10,
  "Sick_Days": 2,
  "Remote_Work_Frequency": 2,
  "Team_Size": 8,
  "Training_Hours": 20,
  "Promotions": 1,
  "Employee_Satisfaction_Score": 4.2
}
```

#### Response
```json
{
  "predicted_performance": "High",
  "confidence": {
    "High": 0.85,
    "Medium": 0.12,
    "Low": 0.03
  },
  "timestamp": "2024-03-15T14:30:00"
}
```

---

### Department AI Analytics

**Base Path**: `/api/hr/ai`
**Required Role**: HR
**Authentication**: Required

#### 1. Predict Department Performance
**Endpoint**: `POST /api/hr/ai/predict-department`

#### Request Body
```json
{
  "avg_attendance_rate": 92.5,
  "avg_late_checkins": 2.3,
  "avg_leave_days": 8.5,
  "task_completion_rate": 87.2,
  "avg_performance_rating": 4.1,
  "avg_work_hours": 42.5,
  "task_overload_index": 0.75,
  "engagement_score": 4.3
}
```

#### Response
```json
{
  "productivity_score": 85.7,
  "performance_category": "High",
  "trend": "Improving",
  "attendance_category": "Good",
  "attendance_alert": "Monitor late check-ins",
  "workload_status": "Balanced",
  "ai_insight": "Department showing strong performance with room for attendance improvement",
  "attendance_details": {
    "avg_rate": 92.5,
    "benchmark": 95.0,
    "status": "Below Target"
  }
}
```

---

## Error Handling

### Common HTTP Status Codes
- **200**: Success
- **400**: Bad Request (validation errors, business logic errors)
- **401**: Unauthorized (missing or invalid JWT token)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found (resource doesn't exist)
- **500**: Internal Server Error

### Error Response Format
```json
{
  "message": "Error description",
  "timestamp": "2024-03-15T14:30:00",
  "status": 400
}
```

### Common Error Scenarios
1. **Invalid JWT Token**: 401 Unauthorized
2. **Insufficient Permissions**: 403 Forbidden
3. **Validation Errors**: 400 Bad Request with validation message
4. **Resource Not Found**: 404 Not Found
5. **Business Logic Errors**: 400 Bad Request with specific error message

---

## Frontend Integration Guide

### 1. Authentication Flow
```javascript
// Login with CORS support
const loginResponse = await fetch('http://localhost:8086/auth/login', {
  method: 'POST',
  headers: { 
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  credentials: 'include', // Important for CORS with credentials
  body: JSON.stringify({ email, password })
});
const { token } = await loginResponse.json();

// Store token
localStorage.setItem('jwt_token', token);

// Use token in subsequent requests
const apiResponse = await fetch('http://localhost:8086/api/employee/profile', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  credentials: 'include' // Important for CORS
});
```

### 2. Role-Based UI Components
```javascript
// Check user role from JWT token payload
const getUserRole = (token) => {
  const payload = JSON.parse(atob(token.split('.')[1]));
  return payload.role; // Returns 'HR' or 'EMPLOYEE'
};

// Conditional rendering based on role
const role = getUserRole(token);
if (role === 'HR') {
  // Show HR-specific components
} else if (role === 'EMPLOYEE') {
  // Show employee-specific components
}
```

### 3. Error Handling
```javascript
const handleApiCall = async (url, options = {}) => {
  try {
    // Ensure full URL and proper headers for CORS
    const fullUrl = url.startsWith('http') ? url : `http://localhost:8086${url}`;
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers
      },
      credentials: 'include' // Important for CORS
    };
    
    const response = await fetch(fullUrl, { ...defaultOptions, ...options });
    
    if (!response.ok) {
      if (response.status === 401) {
        // Redirect to login
        window.location.href = '/login';
        return;
      }
      
      const errorData = await response.json();
      throw new Error(errorData.message || 'API call failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    // Show user-friendly error message
    showErrorMessage(error.message);
  }
};
```

### 4. Date Handling
```javascript
// Format dates for API calls (ISO format)
const formatDateForAPI = (date) => {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
};

// Parse dates from API responses
const parseDateFromAPI = (dateString) => {
  return new Date(dateString);
};
```

### 5. Form Validation
```javascript
// Email validation
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Phone number validation (10-15 digits)
const isValidPhone = (phone) => {
  return /^[+]?[0-9]{10,15}$/.test(phone);
};

// Password validation (minimum 6 characters)
const isValidPassword = (password) => {
  return password.length >= 6;
};
```

### 6. Attendance Management Integration
```javascript
// Check-in functionality with CORS support
const checkIn = async () => {
  const response = await handleApiCall('/employee/attendance/checkin', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (response) {
    showSuccessMessage(response.message);
    updateAttendanceStatus(response);
  }
};

// Get attendance history with date range
const getAttendanceHistory = async (startDate, endDate) => {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', formatDateForAPI(startDate));
  if (endDate) params.append('endDate', formatDateForAPI(endDate));
  
  const response = await handleApiCall(
    `/employee/attendance/history?${params.toString()}`,
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  return response;
};
```

### 7. Leave Management Integration
```javascript
// Submit leave request with CORS support
const submitLeaveRequest = async (leaveData) => {
  const response = await handleApiCall('/api/employee/leave/request', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      startDate: formatDateForAPI(leaveData.startDate),
      endDate: formatDateForAPI(leaveData.endDate),
      leaveType: leaveData.leaveType,
      reason: leaveData.reason
    })
  });
  
  return response;
};

// HR: Approve/Reject leave request
const processLeaveRequest = async (requestId, approved, comments) => {
  const response = await handleApiCall(`/api/hr/leave/request/${requestId}/approve`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ approved, comments })
  });
  
  return response;
};
```

### 8. AI Analytics Integration
```javascript
// Get attendance anomaly analysis with CORS support
const getAttendanceAnomalies = async (startDate, endDate) => {
  const response = await handleApiCall('/hr/attendance/anomaly-check', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      startDate: formatDateForAPI(startDate),
      endDate: formatDateForAPI(endDate)
    })
  });
  
  return response;
};

// Get HR alerts
const getHRAlerts = async () => {
  const response = await handleApiCall('/api/hr/ai/attendance/hr-alerts', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  return response;
};
```

---

## Additional Notes for Frontend Development

### 1. Required UI Components
- **Login/Signup Forms**: With proper validation
- **Dashboard**: Role-specific dashboards (Employee vs HR)
- **Employee Profile**: View and edit profile information
- **Attendance Tracker**: Check-in/out buttons, attendance history
- **Leave Management**: Request forms, approval interface (HR)
- **Employee Management**: CRUD operations (HR only)
- **Analytics Dashboard**: AI-powered insights (HR only)

### 2. State Management Considerations
- Store JWT token securely
- Manage user role and permissions
- Cache frequently accessed data (employee profile, etc.)
- Handle real-time updates for attendance status

### 3. Security Best Practices
- Store JWT token in httpOnly cookies or secure localStorage
- Implement automatic token refresh
- Clear sensitive data on logout
- Validate user permissions on frontend (in addition to backend)

### 4. Performance Optimization
- Implement pagination for large data sets (employee lists, attendance history)
- Use debouncing for search/filter inputs
- Cache API responses where appropriate
- Implement loading states for better UX

### 5. Mobile Responsiveness
- Ensure all components work on mobile devices
- Consider touch-friendly interfaces for check-in/out
- Optimize forms for mobile input

### 6. CORS Troubleshooting
If you encounter CORS errors, check the following:

#### Common CORS Issues and Solutions:
1. **Preflight Request Failures**:
   - Ensure your frontend includes `credentials: 'include'` in fetch requests
   - Verify the backend allows the specific HTTP method (GET, POST, PUT, etc.)

2. **Missing Authorization Header**:
   - Make sure to include `Accept: 'application/json'` header
   - Ensure JWT token is properly formatted: `Bearer <token>`

3. **Different Port/Protocol Issues**:
   - Backend supports both `localhost` and `127.0.0.1`
   - Supports both port 5173 (Vite) and 3000 (React)

4. **Browser Console Errors**:
   ```javascript
   // If you see CORS errors, try this debug approach:
   const testCORS = async () => {
     try {
       const response = await fetch('http://localhost:8086/auth/login', {
         method: 'OPTIONS', // Test preflight
         headers: {
           'Content-Type': 'application/json',
           'Access-Control-Request-Method': 'POST',
           'Access-Control-Request-Headers': 'Content-Type, Authorization'
         }
       });
       console.log('CORS preflight successful:', response.status);
     } catch (error) {
       console.error('CORS preflight failed:', error);
     }
   };
   ```

5. **Development vs Production**:
   - For production, update the allowed origins in `CorsConfig.java`
   - Add your production domain to the `setAllowedOrigins` list

This documentation provides all the necessary information for frontend developers to integrate with the Employee Management System API effectively.