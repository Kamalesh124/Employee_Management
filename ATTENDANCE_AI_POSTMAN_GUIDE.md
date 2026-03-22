# Attendance AI Endpoints - Postman Testing Guide

## 🔐 Prerequisites

You need an **HR JWT Token** to test these endpoints. 

### Get HR Token:
```
POST http://localhost:8086/auth/login
Content-Type: application/json

{
  "email": "hr@test.com",
  "password": "password123"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```

---

## ✅ Endpoint 1: Predict Attendance Anomaly

**URL:** `POST http://localhost:8086/api/hr/ai/attendance/predict`

**Headers:**
```
Authorization: Bearer [YOUR_HR_TOKEN]
Content-Type: application/json
Accept: application/json
```

**Request Body:**
```json
{
  "emp_name": "Aarav Sinha",
  "date": "2024-03-15",
  "in_time": "09:15",
  "out_time": "17:00",
  "work_dur": "7h 45m",
  "ot": "0h",
  "late_by": "15m",
  "early_by": "30m"
}
```

**Expected Response (200 OK):**
```json
{
  "employee": "Aarav Sinha",
  "anomaly": true,
  "risk_score": 0.75,
  "date": null
}
```

**What This Does:**
- Sends attendance data to the FastAPI ML model
- Returns whether the attendance pattern is anomalous
- Provides a risk score (0-1, higher = more anomalous)

**Test Cases:**

### Normal Attendance (Low Risk)
```json
{
  "emp_name": "John Doe",
  "date": "2024-03-15",
  "in_time": "09:00",
  "out_time": "17:00",
  "work_dur": "8h 00m",
  "ot": "0h",
  "late_by": "0m",
  "early_by": "0m"
}
```
Expected: `anomaly: false, risk_score: ~0.1-0.3`

### Suspicious Attendance (High Risk)
```json
{
  "emp_name": "Jane Smith",
  "date": "2024-03-15",
  "in_time": "11:30",
  "out_time": "12:00",
  "work_dur": "0h 30m",
  "ot": "0h",
  "late_by": "2h 30m",
  "early_by": "8h 00m"
}
```
Expected: `anomaly: true, risk_score: ~0.8-0.95`

---

## ✅ Endpoint 2: Get HR Alerts

**URL:** `GET http://localhost:8086/api/hr/ai/attendance/hr-alerts`

**Headers:**
```
Authorization: Bearer [YOUR_HR_TOKEN]
Content-Type: application/json
Accept: application/json
```

**No Request Body**

**Expected Response (200 OK):**
```json
{
  "total_alerts": 0,
  "employees": []
}
```

**Note:** Currently returns mock data (0 alerts). In production, this would:
- Query the database for all anomalies detected
- Count anomalies per employee
- Return employees with most anomalies

**Example Response (when data exists):**
```json
{
  "total_alerts": 5,
  "employees": [
    {
      "emp_name": "Aarav Sinha",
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

## ✅ Endpoint 3: Get Attendance Statistics

**URL:** `GET http://localhost:8086/api/hr/ai/attendance/stats`

**Headers:**
```
Authorization: Bearer [YOUR_HR_TOKEN]
Content-Type: application/json
Accept: application/json
```

**No Request Body**

**Expected Response (200 OK):**
```json
{
  "total_records": 0,
  "total_employees": 0,
  "anomalous_records": 0,
  "normal_records": 0,
  "anomaly_rate": 0.0
}
```

**Note:** Currently returns mock data (0 records). In production, this would:
- Count total attendance records in database
- Count unique employees
- Count anomalous vs normal records
- Calculate anomaly rate percentage

**Example Response (when data exists):**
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

## 🔧 Troubleshooting

### Error: 401 Unauthorized
**Cause:** Invalid or missing JWT token
**Solution:** 
- Make sure you're using an HR token (not EMPLOYEE)
- Check token hasn't expired
- Verify Authorization header format: `Bearer [token]`

### Error: 403 Forbidden
**Cause:** User doesn't have HR role
**Solution:**
- Login with an HR account
- Create an HR account if needed

### Error: 500 Internal Server Error
**Cause:** FastAPI service not running or connection failed
**Solution:**
- Make sure FastAPI service is running on port 8083
- Check `attend_anamoly/main.py` is running
- Verify `ai.attendance.base-url=http://127.0.0.1:8083` in `application.properties`

### Error: Connection Refused
**Cause:** Backend service not running
**Solution:**
- Start Spring Boot backend: `mvn spring-boot:run` (port 8086)
- Start FastAPI service: `python attend_anamoly/main.py` (port 8083)

---

## 📊 Complete Postman Collection

Save this as `Attendance_AI_Collection.json` and import into Postman:

```json
{
  "info": {
    "name": "Attendance AI Endpoints",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Get HR Token",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"email\": \"hr@test.com\", \"password\": \"password123\"}"
        },
        "url": {
          "raw": "http://localhost:8086/auth/login",
          "protocol": "http",
          "host": ["localhost"],
          "port": "8086",
          "path": ["auth", "login"]
        }
      }
    },
    {
      "name": "Predict Attendance Anomaly",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{hr_token}}"
          },
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"emp_name\": \"Aarav Sinha\", \"date\": \"2024-03-15\", \"in_time\": \"09:15\", \"out_time\": \"17:00\", \"work_dur\": \"7h 45m\", \"ot\": \"0h\", \"late_by\": \"15m\", \"early_by\": \"30m\"}"
        },
        "url": {
          "raw": "http://localhost:8086/api/hr/ai/attendance/predict",
          "protocol": "http",
          "host": ["localhost"],
          "port": "8086",
          "path": ["api", "hr", "ai", "attendance", "predict"]
        }
      }
    },
    {
      "name": "Get HR Alerts",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{hr_token}}"
          }
        ],
        "url": {
          "raw": "http://localhost:8086/api/hr/ai/attendance/hr-alerts",
          "protocol": "http",
          "host": ["localhost"],
          "port": "8086",
          "path": ["api", "hr", "ai", "attendance", "hr-alerts"]
        }
      }
    },
    {
      "name": "Get Attendance Statistics",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{hr_token}}"
          }
        ],
        "url": {
          "raw": "http://localhost:8086/api/hr/ai/attendance/stats",
          "protocol": "http",
          "host": ["localhost"],
          "port": "8086",
          "path": ["api", "hr", "ai", "attendance", "stats"]
        }
      }
    }
  ]
}
```

---

## 🚀 Quick Start

1. **Start Backend:**
   ```bash
   cd employeemgmt4
   mvn spring-boot:run
   ```

2. **Start FastAPI Service:**
   ```bash
   cd attend_anamoly
   python main.py
   ```

3. **Get HR Token:**
   - POST to `/auth/login` with HR credentials
   - Copy the token

4. **Test Endpoints:**
   - Use the token in Authorization header
   - Test each endpoint with provided examples

---

## 📝 Notes

- All timestamps use 24-hour format (HH:MM)
- Durations use format "HHh MMm" (e.g., "7h 45m")
- Risk scores range from 0.0 (normal) to 1.0 (highly anomalous)
- Anomaly detection uses Isolation Forest ML algorithm
- Features considered: late arrival, early departure, work duration, overtime
