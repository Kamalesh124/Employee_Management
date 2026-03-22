from fastapi import FastAPI
import pandas as pd
import joblib

app = FastAPI(title="Department AI Intelligence API")

reg_model = joblib.load("department_productivity_model.pkl")
clf_model = joblib.load("department_category_model.pkl")

def categorize_attendance(rate):
    if rate >= 95:
        return "Excellent"
    elif rate >= 85:
        return "Good"
    elif rate >= 75:
        return "Average"
    else:
        return "Poor"

def get_attendance_alert(rate, company_avg=85.0):
    if rate < company_avg * 0.85:
        return "Low Attendance"
    elif rate > company_avg * 1.1:
        return "High Attendance"
    else:
        return "Normal"

def generate_insight(data, trend, workload, attendance_alert):
    insights = []
    if trend == "Declining":
        insights.append("Performance declining")
    if attendance_alert == "Low Attendance":
        insights.append("Low attendance concern")
    if workload == "Overloaded":
        insights.append("Team overloaded")
    if attendance_alert == "High Attendance" and data.get("avg_performance_rating", 0) > 4.0:
        insights.append("Excellent attendance & performance")
    if not insights:
        insights.append("Department stable")
    return ", ".join(insights)

@app.post("/predict-department")
def predict_department(dept: dict):

    df = pd.DataFrame([dept])

    features = [
        "avg_attendance_rate",
        "avg_late_checkins",
        "avg_leave_days",
        "task_completion_rate",
        "avg_performance_rating",
        "avg_work_hours",
        "task_overload_index",
        "engagement_score"
    ]

    X = df[features]

    productivity_score = reg_model.predict(X)[0]
    category = clf_model.predict(X)[0]

    trend = "Stable"
    if productivity_score > 80:
        trend = "Improving"
    elif productivity_score < 65:
        trend = "Declining"

    workload = "Balanced"
    if dept["task_overload_index"] > 1.5:
        workload = "Overloaded"
    elif dept["task_overload_index"] < 0.7:
        workload = "Underutilized"

    attendance_rate = dept["avg_attendance_rate"]
    attendance_category = categorize_attendance(attendance_rate)
    attendance_alert = get_attendance_alert(attendance_rate)

    insight = generate_insight(dept, trend, workload, attendance_alert)

    return {
        "productivity_score": round(productivity_score, 2),
        "performance_category": category,
        "trend": trend,
        "attendance_category": attendance_category,
        "attendance_alert": attendance_alert,
        "workload_status": workload,
        "ai_insight": insight,
        "attendance_details": {
            "rate": attendance_rate,
            "late_checkins": dept.get("avg_late_checkins", 0),
            "category": attendance_category
        }
    }
