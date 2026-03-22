# Employee Profile Module

## Overview
The Employee Profile Module allows employees to view and update their personal information in the HRMS system. This is an essential feature that makes the system usable for employees by providing self-service capabilities.

## Features

### 1. View Profile
- Employees can view their complete profile information
- Includes personal details, department, role, and performance metrics
- Read-only access to performance ratings and attendance rates

### 2. Update Profile
- Employees can update their phone number and address
- Input validation ensures data integrity
- Other fields (department, role, etc.) are managed by HR only

## API Endpoints

### GET /api/employee/profile
**Description:** Retrieve the authenticated employee's profile information

**Authentication:** Required (JWT token)
**Authorization:** EMPLOYEE or HR role

**Response:**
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

### PUT /api/employee/update-profile
**Description:** Update the authenticated employee's profile information

**Authentication:** Required (JWT token)
**Authorization:** EMPLOYEE or HR role

**Request Body:**
```json
{
  "phoneNumber": "+1234567890",
  "address": "456 New St, City, State"
}
```

**Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john.doe@company.com",
  "department": "Engineering",
  "role": "Software Developer",
  "jobTitle": "Senior Developer",
  "phoneNumber": "+1234567890",
  "address": "456 New St, City, State",
  "status": "Active",
  "performanceRating": 4.5,
  "attendanceRate": 95.0
}
```

## Validation Rules

### Phone Number
- Must be 10-15 digits
- Can include a leading '+' sign
- Pattern: `^[+]?[0-9]{10,15}$`

### Address
- Maximum 500 characters
- Optional field

## Security

### Authentication
- All endpoints require JWT authentication
- Token must be included in the Authorization header: `Bearer <token>`

### Authorization
- Employees can only access their own profile (identified by email in JWT)
- HR users can access any employee profile
- Role-based access control using Spring Security

## Implementation Details

### Components Created

1. **DTOs**
   - `EmployeeProfileResponseDTO`: Response format for profile data
   - `EmployeeProfileUpdateDTO`: Request format for profile updates

2. **Controller**
   - `EmployeeProfileController`: REST endpoints for profile operations

3. **Service**
   - `EmployeeProfileService`: Business logic for profile management

### Database Schema
Uses existing `Employee` entity with the following relevant fields:
- `id`: Primary key
- `name`: Employee name (read-only)
- `email`: Employee email (read-only, used for authentication)
- `department`: Department name (read-only)
- `role`: Job role (read-only)
- `jobTitle`: Job title (read-only)
- `phoneNumber`: Phone number (updatable)
- `address`: Address (updatable)
- `status`: Employment status (read-only)
- `performanceRating`: Performance rating (read-only)
- `attendanceRate`: Attendance rate (read-only)

## Usage Examples

### 1. Get Employee Profile
```bash
curl -X GET "http://localhost:8080/api/employee/profile" \
  -H "Authorization: Bearer <jwt-token>" \
  -H "Content-Type: application/json"
```

### 2. Update Employee Profile
```bash
curl -X PUT "http://localhost:8080/api/employee/update-profile" \
  -H "Authorization: Bearer <jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+1234567890",
    "address": "456 New Address, City, State"
  }'
```

## Error Handling

### Common Error Responses

**401 Unauthorized**
```json
{
  "error": "Unauthorized",
  "message": "JWT token is missing or invalid"
}
```

**404 Not Found**
```json
{
  "error": "Not Found",
  "message": "Employee profile not found for email: user@example.com"
}
```

**400 Bad Request**
```json
{
  "error": "Validation Failed",
  "message": "Phone number must be 10-15 digits"
}
```

## Integration with Existing System

This module integrates seamlessly with the existing HRMS system:
- Uses existing `Employee` entity and repository
- Leverages existing JWT authentication and authorization
- Follows established patterns for DTOs and controllers
- Compatible with existing security configuration

## Future Enhancements

1. **Profile Picture Upload**: Add support for employee profile pictures
2. **Emergency Contacts**: Allow employees to manage emergency contact information
3. **Preferences**: Add user preferences for notifications, language, etc.
4. **Audit Trail**: Track profile changes for compliance purposes
5. **Bulk Updates**: Allow HR to update multiple employee profiles simultaneously