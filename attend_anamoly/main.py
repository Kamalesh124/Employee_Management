from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
import pandas as pd
import pickle
import logging
from datetime import datetime
import psycopg2
from psycopg2.extras import RealDictCursor

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Attendance Anomaly Detection API", version="1.0.0")

# Database connection parameters
DB_HOST = "localhost"
DB_PORT = 5432
DB_NAME = "employeedb"
DB_USER = "postgres"
DB_PASSWORD = "System"

def get_db_connection():
    """Create a database connection"""
    try:
        conn = psycopg2.connect(
            host=DB_HOST,
            port=DB_PORT,
            database=DB_NAME,
            user=DB_USER,
            password=DB_PASSWORD
        )
        return conn
    except Exception as e:
        logger.error(f"Database connection failed: {e}")
        return None

# Load the trained model
try:
    with open('attendance_model.pkl', 'rb') as f:
        model = pickle.load(f)
    logger.info("Attendance anomaly model loaded successfully")
except Exception as e:
    logger.error(f"Failed to load model: {e}")
    model = None

class AttendanceRecord(BaseModel):
    emp_name: str
    date: str
    in_time: str
    out_time: str
    work_dur: str
    ot: str
    late_by: str
    early_by: str

class AttendanceRequest(BaseModel):
    attendance_data: List[AttendanceRecord]

class AnomalyResponse(BaseModel):
    employee: str
    anomaly: bool
    risk_score: float
    date: str = None

class EmployeeAlertDTO(BaseModel):
    emp_name: str
    anomaly_count: int

class HRAlertsResponse(BaseModel):
    total_alerts: int
    employees: List[EmployeeAlertDTO]

class AttendanceStatsResponse(BaseModel):
    total_records: int
    total_employees: int
    anomalous_records: int
    normal_records: int
    anomaly_rate: float

def time_to_minutes(time_str: str) -> int:
    """Convert time string (HH:MM) to minutes"""
    try:
        if not time_str or time_str == "00:00":
            return 0
        hours, minutes = map(int, time_str.split(':'))
        return hours * 60 + minutes
    except:
        return 0

def duration_to_hours(duration_str: str) -> float:
    """Convert duration string (HH:MM) to hours"""
    try:
        if not duration_str or duration_str == "00:00":
            return 0.0
        hours, minutes = map(int, duration_str.split(':'))
        return hours + minutes / 60
    except:
        return 0.0

def preprocess_attendance_data(records: List[AttendanceRecord]) -> pd.DataFrame:
    """Convert attendance records to DataFrame with features for ML model"""
    data = []
    
    for record in records:
        # Convert to the exact format expected by the trained model
        in_min = time_to_minutes(record.in_time)
        out_min = time_to_minutes(record.out_time)
        work_hours = duration_to_hours(record.work_dur)
        ot_hours = duration_to_hours(record.ot)
        late_minutes = duration_to_hours(record.late_by) * 60
        early_minutes = duration_to_hours(record.early_by) * 60
        
        # Calculate derived features
        absence_flag = 1 if in_min == 0 else 0
        irregular_hours = 1 if work_hours < 6 or work_hours > 11 else 0
        absence_spike = 0  # For single predictions, we can't calculate rolling window
        
        data.append({
            'emp_name': record.emp_name,
            'in_min': in_min,
            'out_min': out_min,
            'work_hours': work_hours,
            'ot_hours': ot_hours,
            'late_minutes': late_minutes,
            'early_minutes': early_minutes,
            'absence_flag': absence_flag,
            'absence_spike': absence_spike,
            'irregular_hours': irregular_hours
        })
    
    return pd.DataFrame(data)

@app.get("/")
async def root():
    return {"message": "Attendance Anomaly Detection API", "status": "running"}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "timestamp": datetime.now().isoformat()
    }

@app.post("/predict", response_model=List[AnomalyResponse])
async def predict_anomalies(request: AttendanceRequest):
    """Predict attendance anomalies for given records"""
    
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    if not request.attendance_data:
        raise HTTPException(status_code=400, detail="No attendance data provided")
    
    try:
        logger.info(f"Processing {len(request.attendance_data)} attendance records")
        
        # Preprocess the data
        df = preprocess_attendance_data(request.attendance_data)
        
        # Prepare features for prediction (using exact feature names from training)
        feature_columns = [
            "in_min", "out_min", "work_hours", "ot_hours",
            "late_minutes", "early_minutes",
            "absence_flag", "absence_spike", "irregular_hours"
        ]
        
        X = df[feature_columns]
        
        # Make predictions
        predictions = model.predict(X)
        
        # Get anomaly scores (distance from normal behavior)
        # For isolation forest: negative scores are anomalies
        scores = model.decision_function(X)
        
        # Normalize scores to 0-1 range (higher = more anomalous)
        min_score = scores.min()
        max_score = scores.max()
        if max_score != min_score:
            normalized_scores = (scores - min_score) / (max_score - min_score)
            # Invert so higher score means more anomalous
            risk_scores = 1 - normalized_scores
        else:
            risk_scores = [0.5] * len(scores)
        
        # Prepare response
        results = []
        for i, (_, row) in enumerate(df.iterrows()):
            is_anomaly = predictions[i] == -1  # Isolation Forest returns -1 for anomalies
            risk_score = float(risk_scores[i])
            
            results.append(AnomalyResponse(
                employee=row['emp_name'],
                anomaly=is_anomaly,
                risk_score=round(risk_score, 3)
            ))
        
        logger.info(f"Prediction completed. Found {sum(1 for r in results if r.anomaly)} anomalies")
        return results
        
    except Exception as e:
        logger.error(f"Prediction failed: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.post("/predict-single")
async def predict_single_anomaly(record: AttendanceRecord):
    """Predict anomaly for a single attendance record"""
    
    request = AttendanceRequest(attendance_data=[record])
    results = await predict_anomalies(request)
    
    return results[0] if results else None

@app.get("/hr-alerts", response_model=HRAlertsResponse)
async def get_hr_alerts():
    """Get HR alerts summary - queries database for anomalies"""
    try:
        conn = get_db_connection()
        if not conn:
            logger.warning("Database connection failed, returning empty alerts")
            return HRAlertsResponse(total_alerts=0, employees=[])
        
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        
        # Query all attendance records
        cursor.execute("""
            SELECT a.id, a.employee_id, a.check_in, a.check_out, a.date,
                   e.name as employee_name
            FROM attendance a
            JOIN employee e ON a.employee_id = e.id
            WHERE a.check_out IS NOT NULL
            ORDER BY a.date DESC
            LIMIT 1000
        """)
        
        records = cursor.fetchall()
        cursor.close()
        conn.close()
        
        if not records:
            logger.info("No attendance records found")
            return HRAlertsResponse(total_alerts=0, employees=[])
        
        # Convert to attendance records for analysis
        attendance_records = []
        for record in records:
            try:
                check_in = record['check_in']
                check_out = record['check_out']
                
                # Handle both datetime and time objects
                if check_in is None or check_out is None:
                    continue
                
                # Convert to time strings
                if hasattr(check_in, 'strftime'):
                    in_time = check_in.strftime("%H:%M")
                else:
                    in_time = str(check_in)[:5]
                
                if hasattr(check_out, 'strftime'):
                    out_time = check_out.strftime("%H:%M")
                else:
                    out_time = str(check_out)[:5]
                
                # Calculate work duration - handle both datetime and time
                work_dur = "08:00"  # Default 8 hours
                try:
                    if hasattr(check_in, 'hour') and hasattr(check_out, 'hour'):
                        in_minutes = check_in.hour * 60 + check_in.minute
                        out_minutes = check_out.hour * 60 + check_out.minute
                        if out_minutes < in_minutes:
                            out_minutes += 24 * 60  # Next day
                        duration_minutes = out_minutes - in_minutes
                        hours = duration_minutes // 60
                        minutes = duration_minutes % 60
                        work_dur = f"{hours:02d}:{minutes:02d}"
                except Exception as e:
                    logger.debug(f"Could not calculate duration: {e}")
                    work_dur = "08:00"
                
                attendance_records.append(AttendanceRecord(
                    emp_name=record['employee_name'],
                    date=record['date'].isoformat() if record['date'] else "2024-01-01",
                    in_time=in_time,
                    out_time=out_time,
                    work_dur=work_dur,
                    ot="00:00",
                    late_by="00:00",
                    early_by="00:00"
                ))
            except Exception as e:
                logger.warning(f"Error processing record: {e}")
                continue
        
        if not attendance_records:
            return HRAlertsResponse(total_alerts=0, employees=[])
        
        # Analyze for anomalies
        logger.info(f"Analyzing {len(attendance_records)} records for anomalies")
        
        df = preprocess_attendance_data(attendance_records)
        feature_columns = [
            "in_min", "out_min", "work_hours", "ot_hours",
            "late_minutes", "early_minutes",
            "absence_flag", "absence_spike", "irregular_hours"
        ]
        
        X = df[feature_columns]
        predictions = model.predict(X)
        
        # Count anomalies per employee
        anomaly_counts = {}
        for i, (_, row) in enumerate(df.iterrows()):
            is_anomaly = predictions[i] == -1
            if is_anomaly:
                emp_name = row['emp_name']
                anomaly_counts[emp_name] = anomaly_counts.get(emp_name, 0) + 1
        
        # Convert to response format
        employees = [
            EmployeeAlertDTO(emp_name=name, anomaly_count=count)
            for name, count in sorted(anomaly_counts.items(), key=lambda x: x[1], reverse=True)
        ]
        
        total_alerts = sum(count for count in anomaly_counts.values())
        logger.info(f"Found {total_alerts} anomalies across {len(employees)} employees")
        
        return HRAlertsResponse(
            total_alerts=total_alerts,
            employees=employees
        )
        
    except Exception as e:
        logger.error(f"Error fetching HR alerts: {e}", exc_info=True)
        return HRAlertsResponse(total_alerts=0, employees=[])

@app.get("/stats", response_model=AttendanceStatsResponse)
async def get_attendance_stats():
    """Get attendance statistics - queries database for real stats"""
    try:
        conn = get_db_connection()
        if not conn:
            logger.warning("Database connection failed, returning empty stats")
            return AttendanceStatsResponse(
                total_records=0,
                total_employees=0,
                anomalous_records=0,
                normal_records=0,
                anomaly_rate=0.0
            )
        
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        
        # Query all attendance records
        cursor.execute("""
            SELECT a.id, a.employee_id, a.check_in, a.check_out, a.date,
                   e.name as employee_name
            FROM attendance a
            JOIN employee e ON a.employee_id = e.id
            WHERE a.check_out IS NOT NULL
            ORDER BY a.date DESC
            LIMIT 1000
        """)
        
        records = cursor.fetchall()
        
        # Count unique employees
        cursor.execute("SELECT COUNT(DISTINCT employee_id) as count FROM attendance WHERE check_out IS NOT NULL")
        employee_count = cursor.fetchone()['count']
        
        cursor.close()
        conn.close()
        
        total_records = len(records)
        
        if total_records == 0:
            return AttendanceStatsResponse(
                total_records=0,
                total_employees=employee_count,
                anomalous_records=0,
                normal_records=0,
                anomaly_rate=0.0
            )
        
        # Convert to attendance records for analysis
        attendance_records = []
        for record in records:
            try:
                check_in = record['check_in']
                check_out = record['check_out']
                
                if check_in is None or check_out is None:
                    continue
                
                # Convert to time strings
                if hasattr(check_in, 'strftime'):
                    in_time = check_in.strftime("%H:%M")
                else:
                    in_time = str(check_in)[:5]
                
                if hasattr(check_out, 'strftime'):
                    out_time = check_out.strftime("%H:%M")
                else:
                    out_time = str(check_out)[:5]
                
                # Calculate work duration
                work_dur = "08:00"  # Default 8 hours
                try:
                    if hasattr(check_in, 'hour') and hasattr(check_out, 'hour'):
                        in_minutes = check_in.hour * 60 + check_in.minute
                        out_minutes = check_out.hour * 60 + check_out.minute
                        if out_minutes < in_minutes:
                            out_minutes += 24 * 60  # Next day
                        duration_minutes = out_minutes - in_minutes
                        hours = duration_minutes // 60
                        minutes = duration_minutes % 60
                        work_dur = f"{hours:02d}:{minutes:02d}"
                except Exception as e:
                    logger.debug(f"Could not calculate duration: {e}")
                    work_dur = "08:00"
                
                attendance_records.append(AttendanceRecord(
                    emp_name=record['employee_name'],
                    date=record['date'].isoformat() if record['date'] else "2024-01-01",
                    in_time=in_time,
                    out_time=out_time,
                    work_dur=work_dur,
                    ot="00:00",
                    late_by="00:00",
                    early_by="00:00"
                ))
            except Exception as e:
                logger.warning(f"Error processing record: {e}")
                continue
        
        # Analyze for anomalies
        logger.info(f"Analyzing {len(attendance_records)} records for statistics")
        
        df = preprocess_attendance_data(attendance_records)
        feature_columns = [
            "in_min", "out_min", "work_hours", "ot_hours",
            "late_minutes", "early_minutes",
            "absence_flag", "absence_spike", "irregular_hours"
        ]
        
        X = df[feature_columns]
        predictions = model.predict(X)
        
        # Count anomalies
        anomalous_count = sum(1 for p in predictions if p == -1)
        normal_count = len(attendance_records) - anomalous_count
        anomaly_rate = (anomalous_count / len(attendance_records) * 100) if len(attendance_records) > 0 else 0.0
        
        logger.info(f"Stats: Total={len(attendance_records)}, Anomalous={anomalous_count}, Normal={normal_count}, Rate={anomaly_rate:.2f}%")
        
        return AttendanceStatsResponse(
            total_records=len(attendance_records),
            total_employees=employee_count,
            anomalous_records=anomalous_count,
            normal_records=normal_count,
            anomaly_rate=round(anomaly_rate, 2)
        )
        
    except Exception as e:
        logger.error(f"Error fetching stats: {e}", exc_info=True)
        return AttendanceStatsResponse(
            total_records=0,
            total_employees=0,
            anomalous_records=0,
            normal_records=0,
            anomaly_rate=0.0
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8083)