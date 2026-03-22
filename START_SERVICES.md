# Starting All Services

## 🚀 Quick Start (3 Services)

### Service 1: PostgreSQL Database
Make sure PostgreSQL is running on port 5432 with:
- Database: `employeedb`
- Username: `postgres`
- Password: `System`

### Service 2: Spring Boot Backend (Port 8086)
```bash
cd employeemgmt4
mvn spring-boot:run
```

Wait for: `Started EmployeemgmtApplication in X seconds`

### Service 3: FastAPI Attendance AI (Port 8083) ⚠️ IMPORTANT
```bash
cd attend_anamoly
python main.py
```

Wait for: `Uvicorn running on http://127.0.0.1:8083`

---

## ✅ Verify All Services Are Running

### Check Backend (8086)
```bash
curl http://localhost:8086/auth/login
```
Should return: `400 Bad Request` (expected, no credentials)

### Check FastAPI (8083)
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

### Check Database
```bash
psql -U postgres -d employeedb -c "SELECT 1"
```
Should return: `1`

---

## 🔧 Troubleshooting

### FastAPI Not Starting
**Error:** `ModuleNotFoundError: No module named 'fastapi'`

**Solution:**
```bash
cd attend_anamoly
pip install -r requirement.txt
python main.py
```

### Port Already in Use
**Error:** `Address already in use`

**Solution:**
```bash
# Kill process on port 8083
lsof -ti:8083 | xargs kill -9

# Or use different port
python main.py --port 8084
```

### Database Connection Failed
**Error:** `Connection refused` on port 5432

**Solution:**
- Start PostgreSQL service
- Verify credentials in `application.properties`

---

## 📋 Service Status Checklist

- [ ] PostgreSQL running on 5432
- [ ] Spring Boot running on 8086
- [ ] FastAPI running on 8083
- [ ] All services responding to health checks

Once all 3 services are running, the attendance AI endpoints will work!
