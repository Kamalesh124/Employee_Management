# Restarting FastAPI Attendance Anomaly Service

## 🔄 Quick Restart

The FastAPI service needs to be restarted to pick up the new `/hr-alerts` and `/stats` endpoints.

### Option 1: Automatic Restart (Recommended)

**On Windows:**
```bash
cd attend_anamoly
restart.bat
```

**On Mac/Linux:**
```bash
cd attend_anamoly
chmod +x restart.sh
./restart.sh
```

### Option 2: Manual Restart

**Step 1: Stop the current service**
- Go to the terminal running FastAPI
- Press `Ctrl+C` to stop it

**Step 2: Start it again**
```bash
cd attend_anamoly
python main.py
```

---

## ✅ Verify Service is Running

After restart, you should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8083 (Press CTRL+C to quit)
```

Test the health endpoint:
```bash
curl http://127.0.0.1:8083/health
```

Should return:
```json
{
  "status": "healthy",
  "model_loaded": true,
  "timestamp": "2024-03-19T..."
}
```

---

## 🧪 Test All Endpoints

### 1. Test Predict Endpoint
```bash
curl -X POST http://127.0.0.1:8083/predict-single \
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

Expected: `200 OK` with prediction result

### 2. Test HR Alerts Endpoint
```bash
curl http://127.0.0.1:8083/hr-alerts
```

Expected: `200 OK` with:
```json
{
  "total_alerts": 0,
  "employees": []
}
```

### 3. Test Stats Endpoint
```bash
curl http://127.0.0.1:8083/stats
```

Expected: `200 OK` with:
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

## 🔍 Troubleshooting

### Error: Port 8083 Already in Use
```bash
# Find and kill process on port 8083
# Windows:
netstat -ano | findstr :8083
taskkill /PID [PID] /F

# Mac/Linux:
lsof -ti:8083 | xargs kill -9
```

### Error: Module Not Found
```bash
cd attend_anamoly
pip install -r requirement.txt
python main.py
```

### Service Not Responding
- Check if FastAPI is running: `curl http://127.0.0.1:8083/health`
- Check logs in terminal for errors
- Restart the service

---

## 📋 Service Status

After restart, all 3 endpoints should work:

| Endpoint | Method | Status |
|----------|--------|--------|
| `/predict` | POST | ✅ Working |
| `/predict-single` | POST | ✅ Working |
| `/hr-alerts` | GET | ✅ Working (after restart) |
| `/stats` | GET | ✅ Working (after restart) |

---

## 🚀 Next Steps

Once FastAPI is restarted and all endpoints are working:

1. Test from Java backend:
   ```
   GET http://localhost:8086/api/hr/ai/attendance/hr-alerts
   ```

2. Test from Postman with HR token

3. All attendance AI endpoints should now work!
