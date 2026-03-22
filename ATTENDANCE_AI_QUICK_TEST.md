# Attendance AI - Quick Test Guide

## 🚀 Quick Start (5 minutes)

### Step 1: Start Services
```bash
# Terminal 1 - Start Java Backend
cd employeemgmt4
mvn spring-boot:run

# Terminal 2 - Start FastAPI Service
cd attend_anamoly
python main.py
```

### Step 2: Get HR Token
```bash
curl -X POST http://localhost:8086/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"hr@test.com","password":"password123"}'
```

Copy the token from response.

### Step 3: Test Endpoints

#### Test 1: Predict Anomaly
```bash
curl -X POST http://localhost:8086/api/hr/ai/attendance/predict \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "emp_name": "Aarav Sinha",
    "date": "2024-03-15",
    "in_time": "09:15",
    "out_time": "17:00",
    "work_dur": "7h 45m",
    "ot": "0h",
    "late_by": "15m",
    "early_by": "30m"
  }'
```

**Expected Response:**
```json
{
  "employee": "Aarav Sinha",
  "anomaly": true,
  "risk_score": 0.75,
  "date": null
}
```

#### Test 2: Get HR Alerts
```bash
curl -X GET http://localhost:8086/api/hr/ai/attendance/hr-alerts \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected Response:**
```json
{
  "total_alerts": 0,
  "employees": []
}
```

#### Test 3: Get Statistics
```bash
curl -X GET http://localhost:8086/api/hr/ai/attendance/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected Response:**
```json
{
  "total_records": 0,
  "total_employees": 0,
  "anomalous_records": 0,
  "normal_records": 0,
  "anomaly_rate": 0.0
}
```

---

## ✅ What Was Fixed

| Issue | Fix |
|-------|-----|
| Missing `/hr-alerts` endpoint | Added to FastAPI service |
| Missing `/stats` endpoint | Added to FastAPI service |
| Wrong response format | Updated controller to handle list responses |
| No error handling | Added try-catch with logging |
| Missing DTOs | Added response models |

---

## 🔍 Troubleshooting

### Error: 401 Unauthorized
- Use HR token (not employee token)
- Check token format: `Bearer [token]`

### Error: 500 Internal Server Error
- Make sure FastAPI is running on port 8083
- Check logs in both terminals

### Error: Connection Refused
- Start Java backend: `mvn spring-boot:run`
- Start FastAPI: `python main.py`

---

## 📊 Test Data Examples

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
Expected: `anomaly: false, risk_score: 0.1-0.3`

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
Expected: `anomaly: true, risk_score: 0.8-0.95`

---

## 📝 Notes

- All times in 24-hour format (HH:MM)
- Durations in format "HHh MMm"
- Risk score: 0.0 = normal, 1.0 = highly anomalous
- `/hr-alerts` and `/stats` currently return mock data
- Real data will be available after database integration
