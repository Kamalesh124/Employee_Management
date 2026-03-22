@echo off
REM Kill any existing FastAPI process on port 8083
echo Stopping existing FastAPI service...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8083" ^| find "LISTENING"') do taskkill /PID %%a /F 2>nul

REM Wait a moment
timeout /t 2 /nobreak

REM Start the FastAPI service
echo Starting FastAPI Attendance Anomaly Detection Service...
python main.py
