# Employee Management System

A comprehensive Spring Boot REST API application with JWT-based authentication and automated employee profile management.

## 🎯 Purpose and Objectives

### Project Purpose
This Employee Management System serves as a complete backend solution for managing employee data with consistent authentication and business logic integration. The system automatically creates employee profiles when staff members sign up, ensuring data consistency between authentication and business operations.

### Key Features Implemented

#### 1. **Consistent Data Flow**
- ✅ Automatic employee profile creation when users signup with role "EMPLOYEE"
- ✅ Guaranteed data consistency between `users` and `employee` tables
- ✅ No orphaned employee records - every employee has a corresponding user account
- ✅ Proper foreign key relationships linking user and employee data

#### 2. **Flexible Employee Data Management**
- ✅ Nullable performance metrics (rating, attendance) for initial signup
- ✅ HR can update employee details and performance metrics later
- ✅ Comprehensive employee CRUD operations with role-based access
- ✅ Validation to prevent inconsistent data states

#### 3. **Role-Based Security System**
- ✅ JWT-based stateless authentication with role support
- ✅ Two user roles: EMPLOYEE, HR
- ✅ Method-level security with @PreAuthorize annotations
- ✅ Secure password encryption using BCrypt

#### 4. **HR Management Capabilities**
- ✅ Complete employee lifecycle management
- ✅ Performance tracking and updates
- ✅ Advanced filtering and search capabilities
- ✅ Dedicated endpoints for performance metric updates

#### 5. **Employee Self-Service Profile Module**
- ✅ Employees can view their complete profile information
- ✅ Self-service profile updates (phone number and address)
- ✅ Read-only access to performance metrics and department info
- ✅ Secure access with JWT authentication

#### 6. **Leave Request Workflow System**
- ✅ Complete leave request submission and approval workflow
- ✅ Employee self-service leave request submission
- ✅ HR review and approval/rejection capabilities
- ✅ Status tracking (PENDING → APPROVED/REJECTED)
- ✅ Audit trail with timestamps and approver information

### Business Value Delivered

1. **Scalability**: The stateless JWT authentication allows horizontal scaling
2. **Security**: Industry-standard security practices protect user data
3. **Maintainability**: Clean architecture makes the codebase easy to extend
4. **Performance**: Efficient database queries and connection management
5. **Developer Experience**: Well-documented APIs with clear examples

### Learning Outcomes

This project demonstrates proficiency in:
- **Spring Boot Framework**: Complete application development lifecycle
- **Spring Security**: Authentication and authorization implementation
- **JWT Tokens**: Stateless authentication mechanism
- **Database Design**: Entity relationships and data persistence
- **REST API Development**: Industry-standard API design patterns
- **Security Implementation**: Password encryption and token management

### Target Use Cases

- **Enterprise Applications**: Foundation for larger employee management systems
- **Microservices Architecture**: Can serve as an authentication microservice
- **Learning Platform**: Educational resource for Spring Boot development
- **Prototype Development**: Quick start template for similar projects

## 🚀 Features

- **Consistent Authentication & Employee Management**: Automatic employee profile creation during signup
- **Role-Based Access Control**: EMPLOYEE and HR roles with appropriate permissions
- **Flexible Data Model**: Nullable performance metrics that HR can update later
- **Data Integrity**: Foreign key relationships prevent orphaned records
- **Comprehensive HR Tools**: Complete employee lifecycle management
- **Employee Self-Service**: Profile viewing and updating capabilities
- **Leave Management Workflow**: Complete leave request and approval system
- **JWT Authentication**: Secure token-based authentication with 1-hour validity
- **Input Validation**: Comprehensive validation on all endpoints
- **Performance Tracking**: Dedicated endpoints for updating employee metrics

## 🔄 Employee Registration Flow

### When an Employee Signs Up:
1. **User Record Created**: Authentication data saved in `users` table
2. **Employee Profile Auto-Created**: Business data saved in `employee` table with `userId` link
3. **Nullable Performance Data**: Rating and attendance initially null, filled by HR later
4. **Consistent State**: Both records created in single transaction

### Data Consistency Rules:
- Every employee record must have a corresponding user record
- Employee records are automatically created for users with role "EMPLOYEE"
- Performance metrics can be null initially and updated by HR later
- Deleting a user also deletes the corresponding employee record
- Email addresses are unique across both tables

## 🛠️ Technologies Used

- **Java 17**
- **Spring Boot 4.0.2**
- **Spring Security**
- **Spring Data JPA**
- **PostgreSQL**
- **JWT (JSON Web Tokens)**
- **Lombok**
- **Maven**

## 📋 Prerequisites

Before running this application, make sure you have:

- Java 17 or higher installed
- Maven 3.6+ installed
- PostgreSQL database server running
- Git (for cloning the repository)

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd employeemgmt
```

### 2. Database Setup
1. Install and start PostgreSQL
2. Create a database named `employeedb`:
```sql
CREATE DATABASE employeedb;
```

### 3. Configure Database Connection
Update the database configuration in `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/employeedb
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### 4. Build and Run
```bash
# Build the project
mvn clean compile

# Run the application
mvn spring-boot:run
```

The application will start on `http://localhost:8086`

## 📚 API Documentation

### Base URL
```
http://localhost:8086
```

### Authentication Endpoints

#### 1. Employee Signup (Auto-creates Employee Profile)
**POST** `/auth/signup`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@company.com",
  "password": "password123",
  "role": "EMPLOYEE",
  "department": "Engineering",
  "jobTitle": "Software Developer",
  "phoneNumber": "+1234567890"
}
```

**Response:**
```
User registered successfully and employee profile created
```

**cURL Example:**
```bash
curl -X POST http://localhost:8086/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@company.com",
    "password": "password123",
    "role": "EMPLOYEE",
    "department": "Engineering",
    "jobTitle": "Software Developer",
    "phoneNumber": "+1234567890"
  }'
```

#### 2. User Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "john@company.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJqb2huQGV4YW1wbGUuY29tIiwiaWF0IjoxNjk5NzUxODk5LCJleHAiOjE2OTk3NTU0OTl9.Em-NZkbxG4uViUZSeV7Sr8OInaQ4UoEPbzUKrxT81-8"
}
```

### HR Employee Management Endpoints (Requires HR Role)

#### 3. List All Employees
**GET** `/api/hr/employees`

**Query Parameters:**
- `department` (optional): Filter by department
- `role` (optional): Filter by job role
- `status` (optional): Filter by status
- `search` (optional): Search by name or email
- `minPerformance` (optional): Minimum performance rating
- `minAttendance` (optional): Minimum attendance rate

**Headers:**
```
Authorization: Bearer <jwt_token>
```

#### 4. Get Employee by ID
**GET** `/api/hr/employees/{id}`

#### 5. Get Employee by Email
**GET** `/api/hr/employees/email/{email}`

#### 6. Update Employee Details
**PUT** `/api/hr/employees/{id}`

**Request Body:**
```json
{
  "department": "Senior Engineering",
  "jobTitle": "Senior Software Developer",
  "status": "Active",
  "performanceRating": 4.8,
  "attendanceRate": 98.5,
  "phoneNumber": "+1234567890",
  "address": "123 Main St, City, State"
}
```

#### 7. Update Employee Performance Only
**PATCH** `/api/hr/employees/{id}/performance?performanceRating=4.5&attendanceRate=95.0`

#### 8. Create Employee (Manual)
**POST** `/api/hr/employees`

**Note**: Employee must have corresponding user account

#### 9. Delete Employee
**DELETE** `/api/hr/employees/{id}`

### Employee Self-Service Profile Endpoints

#### 10. Get Own Profile
**GET** `/api/employee/profile`

**Description:** Allows employees to view their own profile information

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@company.com",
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

#### 11. Update Own Profile
**PUT** `/api/employee/update-profile`

**Description:** Allows employees to update their phone number and address

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "phoneNumber": "+9876543210",
  "address": "456 New Address, City, State"
}
```

**Response:** Updated profile information (same format as GET profile)

**cURL Example:**
```bash
curl -X PUT http://localhost:8086/api/employee/update-profile \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+9876543210",
    "address": "456 New Address, City, State"
  }'
```

### Leave Request Workflow Endpoints

#### 12. Submit Leave Request (Employee)
**POST** `/api/employee/leave/request`

**Description:** Allows employees to submit leave requests

**Headers:**
```
Authorization: Bearer <jwt_token>
```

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

#### 13. Get My Leave Requests (Employee)
**GET** `/api/employee/leave/my-requests`

**Description:** View all leave requests submitted by the authenticated employee

**Headers:**
```
Authorization: Bearer <jwt_token>
```

#### 14. Get Pending Leave Requests (HR)
**GET** `/api/hr/leave/pending`

**Description:** View all pending leave requests for HR review

**Headers:**
```
Authorization: Bearer <hr_jwt_token>
```

#### 15. Approve/Reject Leave Request (HR)
**PUT** `/api/hr/leave/request/{id}/approve`

**Description:** Approve or reject a leave request

**Headers:**
```
Authorization: Bearer <hr_jwt_token>
```

**Request Body:**
```json
{
  "approved": true,
  "comments": "Approved for medical reasons"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8086/api/employee/leave/request \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "startDate": "2026-04-01",
    "endDate": "2026-04-03",
    "leaveType": "Sick Leave",
    "reason": "Medical appointment"
  }'
```

## 🔐 Security Features

### JWT Token Configuration
- **Algorithm**: HS256
- **Validity**: 1 hour (3600 seconds)
- **Secret Key**: Configurable in `JwtUtil.java`

### Password Security
- Passwords are encrypted using BCrypt
- Minimum security standards enforced

### CORS & CSRF
- CSRF protection disabled for stateless API
- Configurable CORS settings

## 🏗️ Project Structure

```
src/
├── main/
│   ├── java/com/example/employeemgmt/
│   │   ├── config/
│   │   │   └── SecurityConfig.java          # Security configuration
│   │   ├── controller/
│   │   │   ├── AuthController.java          # Authentication endpoints
│   │   │   ├── EmployeeController.java      # HR employee management
│   │   │   ├── EmployeeProfileController.java # Employee self-service
│   │   │   ├── LeaveRequestController.java  # Employee leave requests
│   │   │   └── HRLeaveManagementController.java # HR leave management
│   │   ├── dto/
│   │   │   ├── AuthResponse.java            # Login response DTO
│   │   │   ├── LoginRequest.java            # Login request DTO
│   │   │   ├── SignupRequest.java           # Signup request DTO
│   │   │   ├── EmployeeProfileResponseDTO.java # Profile response
│   │   │   ├── EmployeeProfileUpdateDTO.java   # Profile update request
│   │   │   ├── LeaveRequestDTO.java         # Leave request submission
│   │   │   ├── LeaveRequestResponseDTO.java # Leave request response
│   │   │   └── LeaveApprovalDTO.java        # Leave approval request
│   │   ├── entity/
│   │   │   ├── User.java                    # User entity
│   │   │   ├── Employee.java                # Employee entity
│   │   │   ├── LeaveRequest.java            # Leave request entity
│   │   │   └── LeaveStatus.java             # Leave status enum
│   │   ├── repository/
│   │   │   ├── UserRepository.java          # User data access
│   │   │   ├── EmployeeRepository.java      # Employee data access
│   │   │   └── LeaveRequestRepository.java  # Leave request data access
│   │   ├── security/
│   │   │   └── JwtUtil.java                 # JWT utility class
│   │   ├── service/
│   │   │   ├── AuthService.java             # Authentication logic
│   │   │   ├── EmployeeService.java         # HR employee management
│   │   │   ├── EmployeeProfileService.java  # Employee self-service
│   │   │   └── LeaveRequestService.java     # Leave request workflow
│   │   └── EmployeemgmtApplication.java     # Main application class
│   └── resources/
│       └── application.properties           # Configuration file
└── test/
    └── java/com/example/employeemgmt/
        └── EmployeemgmtApplicationTests.java
```

## ⚙️ Configuration

### Application Properties
```properties
# Application name
spring.application.name=employeemgmt

# Database configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/employeedb
spring.datasource.username=postgres
spring.datasource.password=System

# JPA/Hibernate configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

# Server configuration
server.port=8086

# Debug logging (optional)
logging.level.com.example.employeemgmt=DEBUG
logging.level.org.springframework.security=DEBUG
logging.level.org.springframework.web=DEBUG
```

## 🧪 Testing

### Manual Testing with cURL

1. **Test Signup:**
```bash
curl -X POST http://localhost:8086/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"testpass123"}'
```

2. **Test Login:**
```bash
curl -X POST http://localhost:8086/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"testpass123"}'
```

### Using Postman
1. Import the API endpoints into Postman
2. Set Content-Type header to `application/json`
3. Use the JSON request bodies shown above

## 🚨 Troubleshooting

### Common Issues

1. **Port 8086 already in use**
   - Change the port in `application.properties`: `server.port=8087`

2. **Database connection failed**
   - Ensure PostgreSQL is running
   - Verify database credentials in `application.properties`
   - Check if `employeedb` database exists

3. **"user" table syntax error**
   - This is fixed by using `@Table(name = "users")` in the User entity

4. **JWT token expired**
   - Tokens expire after 1 hour
   - Login again to get a new token

### Debug Mode
Enable debug logging by adding to `application.properties`:
```properties
logging.level.com.example.employeemgmt=DEBUG
logging.level.org.springframework.security=DEBUG
```

## 🔄 Future Enhancements

- [ ] Add user roles and permissions
- [ ] Implement refresh tokens
- [ ] Employee profile picture upload
- [ ] Emergency contact management
- [ ] Email verification for signup
- [ ] Password reset functionality
- [ ] API rate limiting
- [ ] Swagger/OpenAPI documentation
- [ ] Unit and integration tests
- [ ] Docker containerization

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

If you encounter any issues or have questions, please:
1. Check the troubleshooting section above
2. Review the application logs
3. Create an issue in the repository

---

**Happy Coding! 🎉**