# Simplified Attendance + AI Anomaly System

## Overview

This system implements a clean separation between attendance recording and AI anomaly detection:

- **Attendance System**: Runs daily automatically for employee check-in/check-out
- **AI Anomaly Detection**: Runs only when HR manually triggers analysis

## Architecture

```
Employee Portal → Spring Boot APIs → Database
                      ↓
HR Dashboard → Spring Boot HR Controller → FastAPI AI Service → AI Results
```

## Components

### 1. Spring Boot Backend

#### Entities
- `Attendance`: Stores daily attendance records with check-in/out times and calculated durations

#### Controllers
- `EmployeeAttendanceController`: Employee check-in/out and history
- `HRAttendanceController`: HR anomaly analysis triggers

#### Services
- `AttendanceService`: Core attendance operations
- `AttendanceAnomalyService`: AI service integration

### 2. FastAPI AI Service

- **Port**: 8083
- **Endpoint**: `/predict`
- **Model**: Uses existing `attendance_model.pkl`

## API Endpoints

### Employee Endpoints

#### Check-in
```http
POST /employee/attendance/checkin
Authorization: Bearer <jwt-token>
```

#### Check-out
```http
POST /employee/attendance/checkout
Authorization: Bearer <jwt-token>
```

#### Attendance History
```http
GET /employee/attendance/history?startDate=2026-03-01&endDate=2026-03-31
Authorization: Bearer <jwt-token>
```

### HR Endpoints

#### Manual Anomaly Analysis
```http
POST /hr/attendance/anomaly-check
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "startDate": "2026-03-01",
  "endDate": "2026-03-31"
}
```

#### Quick Analysis (Last 7 Days)
```http
GET /hr/attendance/anomaly-check/quick
Authorization: Bearer <jwt-token>
```

## Setup Instructions

### 1. Start FastAPI Service

```bash
cd attend_anamoly
pip install -r requirement.txt
python main.py
```

The service will start on `http://127.0.0.1:8083`

### 2. Start Spring Boot Application

```bash
cd employeemgmt4
mvn spring-boot:run
```

The application will start on `http://localhost:8086`

### 3. Test the System

#### Test FastAPI Service
```bash
cd attend_anamoly
python test_api.py
```

#### Test Spring Boot APIs
Use Postman or curl to test the endpoints with proper JWT authentication.

## Database Schema

### Attendance Table
```sql
CREATE TABLE attendance (
    id BIGSERIAL PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    date DATE NOT NULL,
    check_in TIME NOT NULL,
    check_out TIME,
    work_duration INTERVAL,
    overtime INTERVAL,
    late_by INTERVAL,
    early_by INTERVAL,
    status VARCHAR(20) DEFAULT 'CHECKED_IN'
);
```

## Data Flow

### 1. Normal Attendance Flow
1. Employee clicks "Check In" → Creates attendance record
2. Employee clicks "Check Out" → Updates record with calculations
3. Employee views history → Retrieves personal records

### 2. HR Anomaly Analysis Flow
1. HR clicks "Analyze Attendance" → Triggers analysis
2. Spring Boot fetches attendance data → Converts to AI format
3. Calls FastAPI service → Returns anomaly predictions
4. HR sees results immediately → No storage required

## Key Features

- **Separation of Concerns**: Attendance recording vs AI analysis
- **On-Demand AI**: No background jobs or cron scheduling
- **Simple Architecture**: Direct API calls, no message queues
- **Real-time Results**: HR gets immediate feedback
- **Scalable**: Can handle large date ranges efficiently

## Example Response

### Attendance History
```json
[
  {
    "attendanceId": 1,
    "date": "2026-03-14",
    "checkIn": "09:05",
    "checkOut": "17:45",
    "workDuration": "08:40",
    "overtime": "00:40",
    "lateBy": "00:05",
    "earlyBy": "00:00",
    "status": "COMPLETED"
  }
]
```

### Anomaly Analysis
```json
[
  {
    "employee": "Kamalesh",
    "date": "2026-03-14",
    "status": "ANOMALY",
    "riskScore": 0.82
  },
  {
    "employee": "Rahul",
    "date": "2026-03-13",
    "status": "NORMAL",
    "riskScore": 0.12
  }
]
```

## Benefits

1. **Clean Architecture**: Clear separation of daily operations and analysis
2. **Resource Efficient**: AI only runs when needed
3. **Simple Maintenance**: No complex background job management
4. **Immediate Results**: HR gets instant feedback
5. **Flexible**: Easy to extend with additional AI features