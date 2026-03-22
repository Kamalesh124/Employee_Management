from fastapi import FastAPI
from pydantic import BaseModel
import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from datetime import timedelta
import pickle
import os

app = FastAPI(title="Attendance Anomaly Detection API")

model = None
feature_cols = [
    "in_min", "out_min", "work_hours", "ot_hours",
    "late_minutes", "early_minutes",
    "absence_flag", "absence_spike", "irregular_hours"
]

class AttendanceInput(BaseModel):
    emp_name: str
    date: str
    in_time: str
    out_time: str
    work_dur: str
    ot: str = "00:00"
    late_by: str = "00:00"
    early_by: str = "00:00"

def time_to_minutes(t):
    try:
        h, m = map(int, str(t).split(":"))
        return h * 60 + m
    except:
        return 0

def duration_to_hours(d):
    try:
        h, m = map(int, str(d).split(":"))
        return h + m / 60
    except:
        return 0

def load_model():
    global model
    
    if os.path.exists("attendance_model.pkl"):
        with open("attendance_model.pkl", "rb") as f:
            model = pickle.load(f)
        return
    
    if os.path.exists("Attendance_data.csv"):
        df = pd.read_csv("Attendance_data.csv")
        
        df = df.rename(columns={
            "Att. Date": "date",
            "InTime": "in_time",
            "OutTime": "out_time",
            "Work Dur.": "work_dur",
            "OT": "ot",
            "Tot. Dur.": "total_dur",
            "LateBy": "late_by",
            "EarlyGoingBy": "early_by",
            "E_Name": "emp_name"
        })
        
        df["date"] = pd.to_datetime(df["date"], errors="coerce")
        
        df["in_min"] = df["in_time"].apply(time_to_minutes)
        df["out_min"] = df["out_time"].apply(time_to_minutes)
        df["work_hours"] = df["work_dur"].apply(duration_to_hours)
        df["ot_hours"] = df["ot"].apply(duration_to_hours)
        df["late_minutes"] = df["late_by"].apply(duration_to_hours) * 60
        df["early_minutes"] = df["early_by"].apply(duration_to_hours) * 60
        df["absence_flag"] = df["in_min"].apply(lambda x: 1 if x == 0 else 0)
        df["irregular_hours"] = df["work_hours"].apply(lambda x: 1 if x < 6 or x > 11 else 0)
        
        df = df.sort_values(["emp_name", "date"])
        df["absence_spike"] = (
            df.groupby("emp_name")["absence_flag"]
            .rolling(5)
            .sum()
            .reset_index(0, drop=True)
        )
        
        latest_date = df["date"].max()
        window_start = latest_date - timedelta(days=60)
        recent_df = df[df["date"] >= window_start]
        
        train_features = recent_df[feature_cols].fillna(0)
        
        model = IsolationForest(contamination=0.08, random_state=42)
        model.fit(train_features)
        
        with open("attendance_model.pkl", "wb") as f:
            pickle.dump(model, f)
    else:
        model = IsolationForest(contamination=0.08, random_state=42)
        dummy_data = np.random.rand(100, len(feature_cols))
        model.fit(dummy_data)

load_model()

@app.get("/")
def root():
    return {"message": "Attendance Anomaly Detection API", "status": "running"}

@app.post("/predict")
def predict(data: AttendanceInput):
    try:
        in_min = time_to_minutes(data.in_time)
        out_min = time_to_minutes(data.out_time)
        work_hours = duration_to_hours(data.work_dur)
        ot_hours = duration_to_hours(data.ot)
        late_minutes = duration_to_hours(data.late_by) * 60
        early_minutes = duration_to_hours(data.early_by) * 60
        absence_flag = 1 if in_min == 0 else 0
        irregular_hours = 1 if work_hours < 6 or work_hours > 11 else 0
        absence_spike = 0
        
        features = np.array([[
            in_min, out_min, work_hours, ot_hours,
            late_minutes, early_minutes,
            absence_flag, absence_spike, irregular_hours
        ]])
        
        pred = model.predict(features)[0]
        score = model.decision_function(features)[0]
        
        status = "Anomalous" if pred == -1 else "Normal"
        
        return {
            "emp_name": data.emp_name,
            "date": data.date,
            "status": status,
            "risk_score": float(score),
            "features": {
                "in_time_minutes": in_min,
                "work_hours": work_hours,
                "late_minutes": late_minutes,
                "absence_flag": absence_flag
            }
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/hr-alerts")
def get_alerts():
    try:
        if os.path.exists("attendance_with_anomalies.csv"):
            df = pd.read_csv("attendance_with_anomalies.csv")
            df["date"] = pd.to_datetime(df["date"])
            
            latest_date = df["date"].max()
            last_30_days = df[df["date"] >= latest_date - timedelta(days=30)]
            
            anomaly_counts = (
                last_30_days[last_30_days["status"] == "Anomalous"]
                .groupby("emp_name")
                .size()
                .reset_index(name="anomaly_count")
            )
            
            alerts = anomaly_counts[anomaly_counts["anomaly_count"] >= 5]
            
            return {
                "total_alerts": len(alerts),
                "employees": alerts.to_dict(orient="records")
            }
        else:
            return {"total_alerts": 0, "employees": [], "message": "No anomaly data found"}
    except Exception as e:
        return {"error": str(e)}

@app.get("/stats")
def get_stats():
    try:
        if os.path.exists("attendance_with_anomalies.csv"):
            df = pd.read_csv("attendance_with_anomalies.csv")
            
            total_records = len(df)
            anomalous_records = len(df[df["status"] == "Anomalous"])
            normal_records = len(df[df["status"] == "Normal"])
            total_employees = df["emp_name"].nunique()
            
            return {
                "total_records": total_records,
                "total_employees": total_employees,
                "anomalous_records": anomalous_records,
                "normal_records": normal_records,
                "anomaly_rate": round(anomalous_records / total_records * 100, 2)
            }
        else:
            return {"message": "No data available"}
    except Exception as e:
        return {"error": str(e)}