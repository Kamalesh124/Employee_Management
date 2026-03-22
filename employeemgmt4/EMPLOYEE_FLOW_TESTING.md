# Employee Flow Testing Guide

## Testing the Consistent Employee Registration Flow

### Step 1: Employee Signup
Test that employee signup creates both User and Employee records:

```bash
curl -X POST http://localhost:8086/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Johnson",
    "email": "alice@company.com",
    "password": "password123",
    "role": "EMPLOYEE",
    "department": "Marketing",
    "jobTitle": "Marketing Specialist",
    "phoneNumber": "+1555123456"
  }'
```

**Expected Response:**
```
User registered successfully and employee profile created
```

### Step 2: Verify Employee Login
```bash
curl -X POST http://localhost:8086/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@company.com",
    "password": "password123"
  }'
```

**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```

### Step 3: Create HR User
```bash
curl -X POST http://localhost:8086/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "HR Manager",
    "email": "hr@company.com",
    "password": "hrpassword123",
    "role": "HR"
  }'
```

### Step 4: HR Login and Get Token
```bash
curl -X POST http://localhost:8086/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "hr@company.com",
    "password": "hrpassword123"
  }'
```

### Step 5: HR Views Employee (Replace TOKEN with actual JWT)
```bash
curl -X GET http://localhost:8086/api/hr/employees/email/alice@company.com \
  -H "Authorization: Bearer TOKEN"
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "Alice Johnson",
  "email": "alice@company.com",
  "department": "Marketing",
  "role": "Marketing Specialist",
  "status": "Active",
  "performanceRating": null,
  "attendanceRate": null,
  "phoneNumber": "+1555123456",
  "address": null,
  "jobTitle": "Marketing Specialist",
  "userId": 1
}
```

### Step 6: HR Updates Employee Performance
```bash
curl -X PATCH "http://localhost:8086/api/hr/employees/1/performance?performanceRating=4.2&attendanceRate=92.5" \
  -H "Authorization: Bearer TOKEN"
```

### Step 7: HR Updates Employee Details
```bash
curl -X PUT http://localhost:8086/api/hr/employees/1 \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Johnson",
    "email": "alice@company.com",
    "department": "Senior Marketing",
    "role": "Senior Marketing Specialist",
    "status": "Active",
    "performanceRating": 4.5,
    "attendanceRate": 95.0,
    "phoneNumber": "+1555123456",
    "address": "456 Oak Street, City, State",
    "jobTitle": "Senior Marketing Specialist"
  }'
```

## Verification Checklist

- [ ] Employee signup creates both User and Employee records
- [ ] Employee can login successfully
- [ ] HR can view employee details
- [ ] Performance metrics are initially null
- [ ] HR can update performance metrics
- [ ] HR can update all employee details
- [ ] Employee record has correct userId linking to User table
- [ ] No orphaned employee records exist

## Database Verification

Check your database to verify:

1. **Users Table**: Should contain both employee and HR users
2. **Employee Table**: Should contain employee record with userId foreign key
3. **Data Consistency**: Employee email matches User email
4. **Nullable Fields**: Performance metrics can be null initially

## Error Testing

### Test Duplicate Email
```bash
curl -X POST http://localhost:8086/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Another User",
    "email": "alice@company.com",
    "password": "password123",
    "role": "EMPLOYEE"
  }'
```

**Expected Response:**
```
Error: User with this email already exists
```

### Test Employee Access to HR Endpoints
```bash
# Login as employee first, then try to access HR endpoint
curl -X GET http://localhost:8086/api/hr/employees \
  -H "Authorization: Bearer EMPLOYEE_TOKEN"
```

**Expected Response:**
```
403 Forbidden
```