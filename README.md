# 🏢 AI-Powered Employee Management System

## 📋 Project Overview

A comprehensive employee management system that integrates multiple AI services for intelligent workforce analytics. The system combines Spring Boot web application with FastAPI-based AI microservices to provide insights on department performance, attendance anomalies, and employee performance predictions.

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Applications                      │
│              (Postman, Web Browser, Mobile)                │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP/REST API
┌─────────────────────▼───────────────────────────────────────┐
│              Spring Boot Web Application                   │
│                    (Port 8086)                             │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │    Auth     │ │  Employee   │ │    AI Integration   │   │
│  │ Controller  │ │ Controller  │ │    Controllers      │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
└─────────────────────┬───────────────────────────────────────┘
                      │ REST API Calls
┌─────────────────────▼───────────────────────────────────────┐
│                AI Microservices                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │ Department  │ │ Attendance  │ │   Employee Perf.    │   │
│  │AI (8081)    │ │AI (8083)    │ │   AI (8082)         │   │
│  │FastAPI      │ │FastAPI      │ │   FastAPI           │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Key Features

### 🔐 Authentication & Security
- JWT-based authentication
- Secure user registration and login
- Role-based access control (HR, EMPLOYEE)

### 👥 Employee Management
- Employee CRUD operations
- Advanced filtering and search
- Department-wise organization
- Employee profile management

### ⏰ Attendance Management System
- **Real-time Check-in/Check-out**: Employees can record attendance with timestamps
- **Automatic Duration Calculation**: Work hours, overtime, late arrivals, early departures
- **Attendance History**: Complete attendance records with filtering
- **HR Analytics**: Manual anomaly detection and reporting

### 🤖 AI-Powered Analytics
- **Department Intelligence**: Performance prediction and categorization
- **Attendance Anomaly Detection**: Identify irregular attendance patterns using ML
- **Performance Prediction**: ML-based employee performance forecasting
- **Leave Management**: Request and approval workflow
## 📁 Project Structure

```
├── employeemgmt4/                    # Spring Boot Web Application
│   ├── src/main/java/com/example/employeemgmt/
│   │   ├── controller/               # REST API Controllers
│   │   │   ├── AuthController.java
│   │   │   ├── EmployeeController.java
│   │   │   ├── EmployeeAttendanceController.java
│   │   │   ├── HRAttendanceController.java
│   │   │   ├── EmployeePerformanceController.java
│   │   │   ├── DepartmentAIController.java
│   │   │   └── LeaveRequestController.java
│   │   ├── service/                  # Business Logic Services
│   │   │   ├── AttendanceService.java
│   │   │   ├── AttendanceAnomalyService.java
│   │   │   └── EmployeePerformanceService.java
│   │   ├── entity/                   # JPA Entities
│   │   │   ├── Attendance.java
│   │   │   ├── Employee.java
│   │   │   ├── User.java
│   │   │   └── LeaveRequest.java
│   │   ├── dto/                      # Data Transfer Objects
│   │   ├── repository/               # Data Access Layer
│   │   ├── security/                 # JWT Security Configuration
│   │   └── config/                   # Application Configuration
│   └── src/main/resources/
│       └── application.properties    # Configuration File
├── Department_model/                 # Department AI Service
│   ├── main.py                      # FastAPI Application
│   ├── dept_model.py                # ML Model Training
│   ├── department_productivity_model.pkl
│   ├── department_category_model.pkl
│   └── dept_dataset.csv
├── attend_anamoly/                  # Attendance AI Service
│   ├── api.py                       # FastAPI Application
│   ├── model.py                     # ML Model Training
│   ├── attendance_model.pkl
│   └── Attendance_data.csv
└── employee_perfor_model/           # Performance AI Service
    ├── main.py                      # FastAPI Application
    ├── realistic_model.py           # ML Model Training
    ├── employee_perf_classifier.pkl
    └── Extended_Employee_Performance_and_Productivity_Data.csv
```

## 🔧 Technology Stack

### Backend Framework
- **Spring Boot 3.x** - Main web application framework
- **FastAPI** - AI microservices framework
- **Spring Security** - Authentication and authorization
- **Spring Data JPA** - Data persistence layer

### Database
- **PostgreSQL** - Primary database
- **Hibernate** - ORM framework

### Machine Learning
- **scikit-learn** - ML algorithms
- **pandas** - Data manipulation
- **numpy** - Numerical computing
- **joblib** - Model serialization

### Security
- **JWT (JSON Web Tokens)** - Stateless authentication
- **BCrypt** - Password hashing
## 🎯 Module Details

### 1. 🏢 Department AI Intelligence (Port 8081)

**Purpose**: Analyzes department performance and provides actionable insights

**Key Features**:
- Productivity score prediction (0-100)
- Performance categorization (High Performing, Stable, Needs Attention)
- Attendance analysis and alerts
- Workload assessment (Overloaded, Balanced, Underutilized)
- AI-generated insights and recommendations

**ML Models**:
- **Random Forest Regressor**: Predicts numerical productivity scores
- **Random Forest Classifier**: Categorizes department performance levels

**Input Parameters**:
- Average attendance rate
- Late check-ins frequency
- Leave days taken
- Task completion rate
- Performance ratings
- Work hours
- Task overload index
- Engagement score

### 2. 📊 Attendance Management & Anomaly Detection (Port 8083)

**Purpose**: Complete attendance tracking system with AI-powered anomaly detection

**Key Features**:
- **Daily Operations**: Employee check-in/check-out with automatic calculations
- **Duration Tracking**: Work hours, overtime, late arrivals, early departures (stored in minutes)
- **History Management**: Complete attendance records with date filtering
- **Real-time Anomaly Detection**: ML-based irregular pattern identification
- **HR Analytics**: Manual anomaly analysis and reporting dashboard
- **Risk Scoring**: Individual employee risk assessment

**ML Model**:
- **Isolation Forest**: Unsupervised anomaly detection algorithm

**Attendance Features**:
- Automatic work duration calculation
- Late arrival tracking (standard: 9:00 AM)
- Early departure detection (standard: 5:30 PM)
- Overtime calculation (beyond 8 hours)
- Status tracking (CHECKED_IN, COMPLETED)

**Detection Criteria**:
- Unusual check-in/check-out times
- Irregular work hours (< 6 hours or > 11 hours)
- Frequent absences patterns
- Late arrivals and early departures
- Work pattern anomalies

### 3. 🎯 Employee Performance Prediction (Port 8082)

**Purpose**: Predicts employee performance based on various factors

**Key Features**:
- Performance level prediction
- Confidence scoring
- Multi-factor analysis
- Career development insights

**ML Model**:
- **Classification Pipeline**: Predicts performance categories

**Input Factors**:
- Department and job title
- Demographics (age, gender)
- Experience and tenure
- Education level
- Salary and work hours
- Project load and team size
- Training hours and promotions
- Satisfaction scores
## 🌐 API Endpoints

### Authentication Endpoints
```
POST /auth/signup          # User registration
POST /auth/login           # User authentication
```

### Employee Management Endpoints
```
GET  /api/employees        # List all employees (with filtering)
POST /api/employees        # Create new employee
```

### Attendance Management Endpoints
```
POST /employee/attendance/checkin           # Employee check-in
POST /employee/attendance/checkout          # Employee check-out
GET  /employee/attendance/history           # Employee attendance history
POST /hr/attendance/anomaly-check           # HR manual anomaly analysis
GET  /hr/attendance/anomaly-check/quick     # Quick anomaly check (last 7 days)
```

### AI Integration Endpoints
```
POST /api/ai/predict-department                    # Department performance analysis
POST /api/hr/ai/employee_perform/predict-performance  # Employee performance prediction
POST /api/ai/attendance/predict                   # Direct attendance anomaly detection
GET  /api/ai/attendance/hr-alerts                 # Get HR alerts
GET  /api/ai/attendance/stats                     # Attendance statistics
```

### Leave Management Endpoints
```
POST /api/leave-requests           # Submit leave request
GET  /api/leave-requests           # Get leave requests
PUT  /api/leave-requests/{id}      # Update leave request status
```

## 🚀 Quick Start Guide

### Prerequisites
- Java 17+
- Maven 3.6+
- Python 3.8+
- PostgreSQL 12+

### 1. Database Setup
```sql
CREATE DATABASE employeedb;
CREATE USER postgres WITH PASSWORD 'System';
GRANT ALL PRIVILEGES ON DATABASE employeedb TO postgres;
```

### 2. Start AI Services

**Department AI Service:**
```bash
cd Department_model
pip install -r requirement.txt
python main.py
# Service runs on http://127.0.0.1:8081
```

**Attendance AI Service:**
```bash
cd attend_anamoly
pip install -r requirement.txt
python main.py
# Service runs on http://127.0.0.1:8083
```

**Performance AI Service:**
```bash
cd employee_perfor_model
pip install -r requirements.txt
python main.py
# Service runs on http://127.0.0.1:8082
```

### 3. Start Spring Boot Application
```bash
cd employeemgmt4
mvn spring-boot:run
```

The application will be available at `http://localhost:8086`
## 📝 Usage Examples

### 1. User Authentication
```bash
# Register new employee
curl -X POST http://localhost:8086/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name":"John Doe",
    "email":"john@company.com",
    "password":"password123",
    "role":"EMPLOYEE"
  }'

# Register HR user
curl -X POST http://localhost:8086/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Jane Smith",
    "email":"hr@company.com",
    "password":"password123",
    "role":"HR"
  }'

# Login
curl -X POST http://localhost:8086/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@company.com","password":"password123"}'
```

### 2. Attendance Management
```bash
# Employee Check-in
curl -X POST http://localhost:8086/employee/attendance/checkin \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Employee Check-out
curl -X POST http://localhost:8086/employee/attendance/checkout \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get Attendance History
curl -X GET "http://localhost:8086/employee/attendance/history?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# HR Anomaly Analysis
curl -X POST http://localhost:8086/hr/attendance/anomaly-check \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_HR_JWT_TOKEN" \
  -d '{
    "startDate": "2026-03-01",
    "endDate": "2026-03-31"
  }'
```

### 3. Employee Performance Prediction
```bash
curl -X POST http://localhost:8086/api/hr/ai/employee_perform/predict-performance \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_HR_JWT_TOKEN" \
  -d '{
    "Department": "Engineering",
    "Gender": "Male",
    "Age": 28,
    "Job_Title": "Software Developer",
    "Years_At_Company": 3,
    "Education_Level": "Bachelor'\''s",
    "Monthly_Salary": 75000.0,
    "Work_Hours_Per_Week": 40,
    "Projects_Handled": 5,
    "Overtime_Hours": 8,
    "Sick_Days": 2,
    "Remote_Work_Frequency": 3,
    "Team_Size": 6,
    "Training_Hours": 20,
    "Promotions": 1,
    "Employee_Satisfaction_Score": 4.2
  }'
```

### 4. Department Analysis
```bash
curl -X POST http://localhost:8086/api/ai/predict-department \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "avg_attendance_rate": 96.0,
    "avg_late_checkins": 1.0,
    "avg_leave_days": 0.5,
    "task_completion_rate": 90.0,
    "avg_performance_rating": 4.5,
    "avg_work_hours": 8.0,
    "task_overload_index": 1.0,
    "engagement_score": 88.0
  }'
```

## 🔧 Configuration

### Application Properties
```properties
# Server Configuration
server.port=8086

# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/employeedb
spring.datasource.username=postgres
spring.datasource.password=System

# AI Services URLs
ai.department.url=http://127.0.0.1:8081/predict-department
ai.employee.performance.url=http://127.0.0.1:8082/predict
ai.attendance.base-url=http://127.0.0.1:8083
```
## 🧪 Testing

### Postman Collection
Import the provided Postman collection for comprehensive API testing:

1. **Authentication Flow**
   - User registration (Employee and HR roles)
   - Login and JWT token retrieval

2. **Employee Attendance Management**
   - Daily check-in and check-out operations
   - Attendance history retrieval with date filtering
   - Real-time duration calculations

3. **HR Analytics and Management**
   - Manual attendance anomaly analysis
   - Quick anomaly checks for recent data
   - Employee performance predictions
   - Department performance analysis

4. **Employee Management**
   - Create, read, update, delete operations
   - Advanced filtering and search

### Sample Test Data

**Employee Check-in/Check-out Flow:**
```json
// 1. Check-in (POST /employee/attendance/checkin)
// No body required, uses JWT token for employee identification

// 2. Check-out (POST /employee/attendance/checkout)  
// No body required, automatically calculates durations

// 3. Expected Response Format:
{
  "attendanceId": 1,
  "employeeId": 2,
  "date": "2026-03-16",
  "checkInTime": "09:15:30",
  "checkOutTime": "17:45:20",
  "workDuration": "08:29",
  "overtime": "00:29", 
  "lateBy": "00:15",
  "earlyBy": "00:00",
  "status": "COMPLETED"
}
```

**HR Anomaly Analysis:**
```json
{
  "startDate": "2026-03-01",
  "endDate": "2026-03-31"
}
```

**Employee Performance Prediction:**
```json
{
  "Department": "Engineering",
  "Gender": "Female",
  "Age": 32,
  "Job_Title": "Senior Developer", 
  "Years_At_Company": 5,
  "Education_Level": "Master's",
  "Monthly_Salary": 95000.0,
  "Work_Hours_Per_Week": 42,
  "Projects_Handled": 8,
  "Overtime_Hours": 5,
  "Sick_Days": 1,
  "Remote_Work_Frequency": 4,
  "Team_Size": 8,
  "Training_Hours": 35,
  "Promotions": 2,
  "Employee_Satisfaction_Score": 4.8
}
```

**High-Performing Department:**
```json
{
  "avg_attendance_rate": 96.0,
  "avg_late_checkins": 1.0,
  "avg_leave_days": 0.5,
  "task_completion_rate": 90.0,
  "avg_performance_rating": 4.5,
  "avg_work_hours": 8.0,
  "task_overload_index": 1.0,
  "engagement_score": 88.0
}
```

**Problem Department:**
```json
{
  "avg_attendance_rate": 72.0,
  "avg_late_checkins": 12.0,
  "avg_leave_days": 4.0,
  "task_completion_rate": 60.0,
  "avg_performance_rating": 2.5,
  "avg_work_hours": 6.5,
  "task_overload_index": 0.6,
  "engagement_score": 55.0
}
```

## 🔍 Monitoring & Analytics

### Department Performance Metrics
- **Productivity Score**: 0-100 scale
- **Performance Categories**: High Performing (80+), Stable (65-79), Needs Attention (<65)
- **Attendance Categories**: Excellent (95%+), Good (85-94%), Average (75-84%), Poor (<75%)
- **Workload Status**: Overloaded (>1.5), Balanced (0.7-1.5), Underutilized (<0.7)

### Attendance Anomaly Indicators
- Unusual check-in/out patterns
- Irregular work duration
- Frequent absences or tardiness
- Risk scoring and alerts

### Performance Prediction Insights
- Performance level classification
- Confidence scores
- Contributing factors analysis
## 🛠️ Development

### Project Setup for Development
```bash
# Clone the repository
git clone <repository-url>
cd employee-management-system

# Setup Python virtual environment for AI services
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install Python dependencies
pip install -r Department_model/requirement.txt
pip install -r attend_anamoly/requirement.txt
pip install -r employee_perfor_model/requirements.txt

# Setup Java environment
cd employeemgmt4
mvn clean install
```

### Adding New AI Services
1. Create new FastAPI application
2. Implement ML model and endpoints
3. Add service configuration to `application.properties`
4. Create corresponding DTOs and service classes
5. Add controller endpoints for integration

### Database Schema
The application uses JPA entities with automatic schema generation:
- **User**: Authentication and user management
- **Employee**: Employee information and relationships  
- **Attendance**: Daily attendance records with calculated durations (stored in minutes)
- **LeaveRequest**: Leave management workflow
- Additional entities can be added as needed

### Key Database Tables

**Attendance Table Structure:**
```sql
CREATE TABLE attendance (
    id BIGSERIAL PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    date DATE NOT NULL,
    check_in TIME NOT NULL,
    check_out TIME,
    work_duration_minutes INTEGER,    -- Work duration in minutes
    overtime_minutes INTEGER,         -- Overtime in minutes  
    late_by_minutes INTEGER,          -- Late arrival in minutes
    early_by_minutes INTEGER,         -- Early departure in minutes
    status VARCHAR(255) DEFAULT 'CHECKED_IN'
);
```

### Additional Documentation
- `ATTENDANCE_MODULE_POSTMAN_GUIDE.md` - Detailed Postman testing guide for attendance features
- `ATTENDANCE_SYSTEM_README.md` - Technical documentation for attendance system architecture

## 🚨 Troubleshooting

### Common Issues

**1. Database Connection Failed**
- Verify PostgreSQL is running
- Check database credentials in `application.properties`
- Ensure database `employeedb` exists

**2. AI Service Connection Refused**
- Verify all AI services are running on correct ports
- Check firewall settings
- Validate service URLs in configuration

**3. JWT Token Issues**
- Ensure proper Authorization header format: `Bearer <token>`
- Check token expiration
- Verify JWT secret configuration

**4. Model Loading Errors**
- Ensure ML model files (.pkl) exist
- Check Python dependencies are installed
- Verify model training completed successfully

### Logs and Debugging
- Spring Boot logs: Check console output for detailed error messages
- AI Service logs: FastAPI provides detailed request/response logging
- Database logs: Enable SQL logging in `application.properties`
## 📈 Performance Optimization

### Database Optimization
- Implement database indexing for frequently queried fields
- Use connection pooling for better resource management
- Consider read replicas for analytics queries

### AI Service Optimization
- Implement model caching for faster predictions
- Use async processing for batch operations
- Consider model versioning for A/B testing

### Security Best Practices
- Regular JWT token rotation
- Input validation and sanitization
- Rate limiting for API endpoints
- HTTPS in production environment

## 🔮 Future Enhancements

### Planned Features
- **Real-time Dashboard**: Interactive web dashboard for analytics
- **Email Notifications**: Automated alerts for HR and managers
- **Mobile Application**: Native mobile app for employees
- **Advanced Analytics**: Predictive analytics and trend analysis
- **Integration APIs**: Third-party HR system integrations

### Scalability Improvements
- Microservices architecture with service discovery
- Container orchestration with Docker/Kubernetes
- Message queuing for asynchronous processing
- Caching layer with Redis

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation and troubleshooting guide

---

**Built with ❤️ using Spring Boot, FastAPI, and Machine Learning**