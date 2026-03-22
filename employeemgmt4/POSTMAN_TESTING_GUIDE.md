# Postman API Testing Guide - Employee Management System

Base URL: `http://localhost:8086`

---

## 1. Authentication Endpoints

### 1.1 User Signup
**Method:** POST  
**URL:** `http://localhost:8086/auth/signup`  
**Headers:**
```
Content-Type: application/json
```
**Body (raw JSON):**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "password": "password123"
}
```
**Expected Response:**
```
User registered successfully
```

---

### 1.2 User Login
**Method:** POST  
**URL:** `http://localhost:8086/auth/login`  
**Headers:**
```
Content-Type: application/json
```
**Body (raw JSON):**
```json
{
  "email": "john.doe@example.com",
  "password": "password123"
}
```
**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "email": "john.doe@example.com"
}
```

---

## 2. Employee Management Endpoints

**⚠️ IMPORTANT: All employee endpoints now require JWT authentication!**  
Add this header to ALL employee requests:
```
Authorization: Bearer <your-token-from-login>
```

### 2.1 Create Employee
**Method:** POST  
**URL:** `http://localhost:8086/api/employees`  
**Headers:**
```
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
**Body (raw JSON):**
```json
{
  "name": "Alice Smith",
  "email": "alice.smith@company.com",
  "department": "Engineering",
  "role": "Software Engineer",
  "status": "Active",
  "performanceRating": 4.5,
  "attendanceRate": 95.5
}
```

**More Sample Employees:**

Employee 2:
```json
{
  "name": "Bob Johnson",
  "email": "bob.johnson@company.com",
  "department": "HR",
  "role": "HR Manager",
  "status": "Active",
  "performanceRating": 4.2,
  "attendanceRate": 98.0
}
```

Employee 3:
```json
{
  "name": "Carol Williams",
  "email": "carol.williams@company.com",
  "department": "Engineering",
  "role": "Senior Developer",
  "status": "Active",
  "performanceRating": 4.8,
  "attendanceRate": 92.3
}
```

Employee 4:
```json
{
  "name": "David Brown",
  "email": "david.brown@company.com",
  "department": "Sales",
  "role": "Sales Executive",
  "status": "On Leave",
  "performanceRating": 3.9,
  "attendanceRate": 88.5
}
```

Employee 5:
```json
{
  "name": "Emma Davis",
  "email": "emma.davis@company.com",
  "department": "Marketing",
  "role": "Marketing Manager",
  "status": "Active",
  "performanceRating": 4.6,
  "attendanceRate": 96.7
}
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "Alice Smith",
  "email": "alice.smith@company.com",
  "department": "Engineering",
  "role": "Software Engineer",
  "status": "Active",
  "performanceRating": 4.5,
  "attendanceRate": 95.5
}
```

---

### 2.2 Get All Employees (No Filter)
**Method:** GET  
**URL:** `http://localhost:8086/api/employees`  
**Headers:**
```
Authorization: Bearer <your-token-from-login>
```  
**Expected Response:**
```json
[
  {
    "id": 1,
    "name": "Alice Smith",
    "email": "alice.smith@company.com",
    "department": "Engineering",
    "role": "Software Engineer",
    "status": "Active",
    "performanceRating": 4.5,
    "attendanceRate": 95.5
  },
  {
    "id": 2,
    "name": "Bob Johnson",
    "email": "bob.johnson@company.com",
    "department": "HR",
    "role": "HR Manager",
    "status": "Active",
    "performanceRating": 4.2,
    "attendanceRate": 98.0
  }
]
```

---

### 2.3 Filter Employees by Department
**Method:** GET  
**URL:** `http://localhost:8086/api/employees?department=Engineering`  
**Headers:**
```
Authorization: Bearer <your-token-from-login>
```  
**Expected Response:** Returns only Engineering department employees

---

### 2.4 Filter Employees by Role
**Method:** GET  
**URL:** `http://localhost:8086/api/employees?role=Software Engineer`  
**Headers:**
```
Authorization: Bearer <your-token-from-login>
```  
**Expected Response:** Returns only Software Engineer role employees

---

### 2.5 Filter Employees by Status
**Method:** GET  
**URL:** `http://localhost:8086/api/employees?status=Active`  
**Headers:**
```
Authorization: Bearer <your-token-from-login>
```  
**Expected Response:** Returns only Active status employees

---

### 2.6 Search Employees by Name/Email
**Method:** GET  
**URL:** `http://localhost:8086/api/employees?search=Alice`  
**Headers:**
```
Authorization: Bearer <your-token-from-login>
```  
**Expected Response:** Returns employees matching "Alice" in name or email

---

### 2.7 Filter by Minimum Performance Rating
**Method:** GET  
**URL:** `http://localhost:8086/api/employees?minPerformance=4.5`  
**Headers:**
```
Authorization: Bearer <your-token-from-login>
```  
**Expected Response:** Returns employees with performance rating >= 4.5

---

### 2.8 Filter by Minimum Attendance Rate
**Method:** GET  
**URL:** `http://localhost:8086/api/employees?minAttendance=95.0`  
**Headers:**
```
Authorization: Bearer <your-token-from-login>
```  
**Expected Response:** Returns employees with attendance rate >= 95.0

---

### 2.9 Combined Filters
**Method:** GET  
**URL:** `http://localhost:8086/api/employees?department=Engineering&status=Active&minPerformance=4.0`  
**Headers:**
```
Authorization: Bearer <your-token-from-login>
```  
**Expected Response:** Returns Active Engineering employees with performance >= 4.0

---

## Testing Workflow in Postman

### Step 1: Create a New Collection
1. Open Postman
2. Click "New" → "Collection"
3. Name it "Employee Management API"

### Step 2: Add Requests
1. Click "Add Request" in your collection
2. Name each request (e.g., "Signup User", "Login User", etc.)
3. Set the method (GET/POST)
4. Enter the URL
5. Add headers if needed
6. Add body for POST requests

### Step 3: Test in Order
1. **Signup** - Create a user account
2. **Login** - Get authentication token ⚠️ **COPY THE TOKEN!**
3. **Test Without Token** - Try GET `/api/employees` without Authorization header (should get 401/403)
4. **Add Token to Postman** - In Authorization tab, select "Bearer Token" and paste your token
5. **Create Employees** - Add 5 sample employees (with token)
6. **Get All Employees** - Verify all employees are created (with token)
7. **Test Filters** - Try different filter combinations (with token)

### Step 4: Setting Up Bearer Token in Postman
**Option 1: Per Request**
1. Go to "Authorization" tab in request
2. Select "Bearer Token" from Type dropdown
3. Paste your token from login response

**Option 2: Collection Level (Recommended)**
1. Click on your collection name
2. Go to "Authorization" tab
3. Select "Bearer Token"
4. Paste your token
5. All requests in collection will use this token automatically
### Step 5: Save Responses
- Click "Save Response" to keep examples
- Use "Tests" tab to add assertions

---

## Security Testing - Verify JWT Protection

### Test 1: Access Without Token (Should Fail)
**Method:** GET  
**URL:** `http://localhost:8086/api/employees`  
**Headers:** None  
**Expected Response:** 401 Unauthorized or 403 Forbidden

### Test 2: Access With Invalid Token (Should Fail)
**Method:** GET  
**URL:** `http://localhost:8086/api/employees`  
**Headers:**
```
Authorization: Bearer invalid-token-here
```
**Expected Response:** 401 Unauthorized or 403 Forbidden

### Test 3: Access With Valid Token (Should Work)
**Method:** GET  
**URL:** `http://localhost:8086/api/employees`  
**Headers:**
```
Authorization: Bearer <valid-token-from-login>
```
**Expected Response:** 200 OK with employee list

### Test 4: Public Endpoints (Should Work Without Token)
- Signup: `POST /auth/signup` - Should work without token
- Login: `POST /auth/login` - Should work without token

---

## Quick Test Script for Postman

You can add this to the "Tests" tab of any request to verify responses:

```javascript
// Check status code
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

// Check response time
pm.test("Response time is less than 500ms", function () {
    pm.expect(pm.response.responseTime).to.be.below(500);
});

// For JSON responses
pm.test("Response is JSON", function () {
    pm.response.to.be.json;
});
```

---

## Common Issues & Solutions

1. **Connection Refused**: Make sure the Spring Boot app is running on port 8086
2. **404 Not Found**: Check the URL path is correct
3. **500 Internal Server Error**: Check the database is running and accessible
4. **Empty Response**: Database might be empty, create some employees first

---

## PostgreSQL Verification Queries

After testing in Postman, verify data in PostgreSQL:

```sql
-- Check all users
SELECT * FROM users;

-- Check all employees
SELECT * FROM employee;

-- Count employees by department
SELECT department, COUNT(*) FROM employee GROUP BY department;

-- Find high performers
SELECT * FROM employee WHERE performance_rating >= 4.5;

-- Find employees with good attendance
SELECT * FROM employee WHERE attendance_rate >= 95.0;
```
