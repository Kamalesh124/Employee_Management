# Employee Profile Module - Postman Testing Examples

## Prerequisites
1. Start the Spring Boot application
2. Create a user account and get a JWT token through the authentication endpoints
3. Ensure you have an employee record associated with your user account

## Authentication Setup

### 1. Login to get JWT Token
```
POST http://localhost:8080/auth/login
Content-Type: application/json

{
  "email": "john.doe@company.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "role": "EMPLOYEE"
}
```

Copy the token value for use in subsequent requests.

## Employee Profile API Tests

### 2. Get Employee Profile
```
GET http://localhost:8080/api/employee/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
Content-Type: application/json
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john.doe@company.com",
  "department": "Engineering",
  "role": "Software Developer",
  "jobTitle": "Senior Developer",
  "phoneNumber": "+1234567890",
  "address": "123 Main St, City, State",
  "status": "Active",
  "performanceRating": 4.5,
  "attendanceRate": 95.0
}
```

### 3. Update Employee Profile
```
PUT http://localhost:8080/api/employee/update-profile
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
Content-Type: application/json

{
  "phoneNumber": "+9876543210",
  "address": "456 New Address, New City, State"
}
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john.doe@company.com",
  "department": "Engineering",
  "role": "Software Developer",
  "jobTitle": "Senior Developer",
  "phoneNumber": "+9876543210",
  "address": "456 New Address, New City, State",
  "status": "Active",
  "performanceRating": 4.5,
  "attendanceRate": 95.0
}
```

### 4. Update Profile with Only Phone Number
```
PUT http://localhost:8080/api/employee/update-profile
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
Content-Type: application/json

{
  "phoneNumber": "+1111111111"
}
```

### 5. Update Profile with Only Address
```
PUT http://localhost:8080/api/employee/update-profile
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
Content-Type: application/json

{
  "address": "789 Another Street, Another City, State"
}
```

## Error Testing Scenarios

### 6. Test Invalid Phone Number Format
```
PUT http://localhost:8080/api/employee/update-profile
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
Content-Type: application/json

{
  "phoneNumber": "invalid-phone-123",
  "address": "Valid Address"
}
```

**Expected Response:** 400 Bad Request
```json
{
  "error": "Validation Failed",
  "message": "Phone number must be 10-15 digits"
}
```

### 7. Test Address Too Long
```
PUT http://localhost:8080/api/employee/update-profile
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
Content-Type: application/json

{
  "address": "This is a very long address that exceeds the maximum allowed length of 500 characters. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. This should definitely exceed 500 characters now."
}
```

**Expected Response:** 400 Bad Request

### 8. Test Without Authentication
```
GET http://localhost:8080/api/employee/profile
Content-Type: application/json
```

**Expected Response:** 401 Unauthorized

### 9. Test with Invalid Token
```
GET http://localhost:8080/api/employee/profile
Authorization: Bearer invalid-token-here
Content-Type: application/json
```

**Expected Response:** 401 Unauthorized

## Postman Collection Setup

### Environment Variables
Create a Postman environment with these variables:
- `baseUrl`: `http://localhost:8080`
- `authToken`: (will be set after login)

### Collection Structure
1. **Authentication**
   - Login (saves token to environment variable)

2. **Employee Profile**
   - Get Profile
   - Update Profile (Full)
   - Update Phone Only
   - Update Address Only

3. **Error Testing**
   - Invalid Phone Format
   - Address Too Long
   - No Authentication
   - Invalid Token

### Pre-request Script for Authentication
Add this to requests that need authentication:
```javascript
pm.request.headers.add({
    key: 'Authorization',
    value: 'Bearer ' + pm.environment.get('authToken')
});
```

### Test Scripts
Add this to the login request to save the token:
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    pm.environment.set('authToken', response.token);
}
```

## Testing Checklist

- [ ] Employee can view their profile
- [ ] Employee can update phone number
- [ ] Employee can update address
- [ ] Employee can update both phone and address
- [ ] Invalid phone number format is rejected
- [ ] Address exceeding 500 characters is rejected
- [ ] Requests without authentication are rejected
- [ ] Requests with invalid tokens are rejected
- [ ] Employee cannot modify read-only fields (name, email, department, etc.)
- [ ] Performance metrics are displayed but not editable