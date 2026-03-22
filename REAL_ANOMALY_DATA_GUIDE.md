# Real Anomaly Data - Setup Guide

## 🎯 What Changed

The `/hr-alerts` and `/stats` endpoints now query the **actual database** instead of returning mock data!

They will:
- ✅ Query all attendance records from PostgreSQL
- ✅ Analyze them using the ML model
- ✅ Return real anomalies found in employee data
- ✅ Show statistics about anomalies

---

## 🚀 Setup Steps

### Step 1: Install New Dependency
```bash
cd attend_anamoly
pip install psycopg2-binary==2.9.9
```

Or install all requirements:
```bash
pip install -r requirement.txt
```

### Step 2: Restart FastAPI Service
```powershell
# Stop current service (Ctrl+C)
# Then restart:
python main.py
```

### Step 3: Verify Database Connection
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

## 🧪 Test the Endpoints

### Test 1: Get HR Alerts (Real Data)
```bash
curl http://127.0.0.1:8083/hr-alerts
```

**Example Response (with real anomalies):**
```json
{
  "total_alerts": 5,
  "employees": [
    {
      "emp_name": "Aarav Sinha",
      "anomaly_count": 3
    },
    {
      "emp_name": "John Doe",
      "anomaly_count": 2
    }
  ]
}
```

### Test 2: Get Statistics (Real Data)
```bash
curl http://127.0.0.1:8083/stats
```

**Example Response (with real statistics):**
```json
{
  "total_records": 150,
  "total_employees": 10,
  "anomalous_records": 12,
  "normal_records": 138,
  "anomaly_rate": 8.0
}
```

---

## 📊 How It Works

1. **Queries Database:**
   - Fetches all attendance records with check-in and check-out times
   - Limits to last 1000 records for performance

2. **Processes Data:**
   - Converts times to features (late arrival, early departure, work duration, etc.)
   - Prepares data for ML model

3. **Analyzes Anomalies:**
   - Uses Isolation Forest ML model
   - Identifies unusual attendance patterns
   - Counts anomalies per employee

4. **Returns Results:**
   - Total alerts count
   - Employees with anomalies
   - Statistics about anomaly rate

---

## 🔧 Database Configuration

The service connects to:
- **Host:** localhost
- **Port:** 5432
- **Database:** employeedb
- **User:** postgres
- **Password:** System

If your database is different, update in `main.py`:
```python
DB_HOST = "localhost"
DB_PORT = 5432
DB_NAME = "employeedb"
DB_USER = "postgres"
DB_PASSWORD = "System"
```

---

## ✅ Troubleshooting

### Error: psycopg2 not found
```bash
pip install psycopg2-binary==2.9.9
```

### Error: Connection refused
- Make sure PostgreSQL is running
- Check database credentials
- Verify database exists

### Error: No records found
- Make sure attendance records exist in database
- Check if employees have check-in/check-out data
- Query database directly:
  ```sql
  SELECT COUNT(*) FROM attendance WHERE check_out IS NOT NULL;
  ```

### Error: Model not loaded
- Make sure `attendance_model.pkl` exists in `attend_anamoly/` folder
- Check file permissions

---

## 📋 From Java Backend

Now when you call from Java:
```
GET http://localhost:8086/api/hr/ai/attendance/hr-alerts
```

It will:
1. Call FastAPI `/hr-alerts`
2. Get real anomalies from database
3. Return actual data to frontend

---

## 🎉 Result

Your HR dashboard will now show:
- ✅ Real anomalies detected in employee attendance
- ✅ Which employees have suspicious patterns
- ✅ Overall anomaly statistics
- ✅ Actionable insights for HR team

No more mock data! 🚀
