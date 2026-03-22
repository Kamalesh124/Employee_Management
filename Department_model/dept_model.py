import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier, IsolationForest
from sklearn.metrics import mean_absolute_error, accuracy_score
import joblib

df = pd.read_csv("dept_dataset.csv")

df["productivity_score"] = (
    0.3 * df["avg_attendance_rate"] +
    0.3 * df["task_completion_rate"] +
    0.4 * (df["avg_performance_rating"] * 20)
)

def categorize(score):
    if score >= 80:
        return "High Performing"
    elif score >= 65:
        return "Stable"
    else:
        return "Needs Attention"

df["performance_category"] = df["productivity_score"].apply(categorize)

df["month"] = pd.to_datetime(df["month"])
df = df.sort_values(["department_id", "month"])

df["score_trend"] = df.groupby("department_id")["productivity_score"] \
                      .transform(lambda x: x.rolling(3, min_periods=1).mean())

df["trend_label"] = np.where(
    df["score_trend"].diff() > 1, "Improving",
    np.where(df["score_trend"].diff() < -1, "Declining", "Stable")
)

def categorize_attendance(rate):
    if rate >= 95:
        return "Excellent"
    elif rate >= 85:
        return "Good"
    elif rate >= 75:
        return "Average"
    else:
        return "Poor"

df["attendance_category"] = df["avg_attendance_rate"].apply(categorize_attendance)

company_avg_attendance = df["avg_attendance_rate"].mean()
df["attendance_alert"] = np.where(
    df["avg_attendance_rate"] < company_avg_attendance * 0.85,
    "Low Attendance",
    np.where(df["avg_attendance_rate"] > company_avg_attendance * 1.1, "High Attendance", "Normal")
)

company_avg_workload = df["task_overload_index"].mean()

df["workload_alert"] = np.where(
    df["task_overload_index"] > company_avg_workload * 1.3,
    "Overloaded",
    np.where(df["task_overload_index"] < company_avg_workload * 0.7, "Underutilized", "Balanced")
)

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

y_reg = df["productivity_score"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y_reg, test_size=0.2, random_state=42
)

reg_model = RandomForestRegressor(n_estimators=150, random_state=42)
reg_model.fit(X_train, y_train)

pred_reg = reg_model.predict(X_test)
print("Regression MAE:", mean_absolute_error(y_test, pred_reg))

joblib.dump(reg_model, "department_productivity_model.pkl")

y_clf = df["performance_category"]

X_train_c, X_test_c, y_train_c, y_test_c = train_test_split(
    X, y_clf, test_size=0.2, random_state=42
)

clf_model = RandomForestClassifier(n_estimators=150, random_state=42)
clf_model.fit(X_train_c, y_train_c)

pred_clf = clf_model.predict(X_test_c)
print("Classification Accuracy:", accuracy_score(y_test_c, pred_clf))

joblib.dump(clf_model, "department_category_model.pkl")

def generate_insight(row):
    insights = []
    if row["trend_label"] == "Declining":
        insights.append("Performance declining")
    if row["attendance_alert"] == "Low Attendance":
        insights.append("Low attendance concern")
    if row["workload_alert"] == "Overloaded":
        insights.append("Team overloaded")
    if row["attendance_alert"] == "High Attendance" and row["performance_category"] == "High Performing":
        insights.append("Excellent attendance & performance")
    if not insights:
        insights.append("Department stable")
    return ", ".join(insights)

df["ai_insight"] = df.apply(generate_insight, axis=1)

print("\n" + "="*80)
print("DEPARTMENT AI ANALYSIS RESULTS")
print("="*80)

for dept_id in sorted(df['department_id'].unique()):
    dept_data = df[df['department_id'] == dept_id].iloc[-1]
    
    print(f"\nDEPARTMENT {dept_id}")
    print("-" * 40)
    print(f"Performance Category: {dept_data['performance_category']}")
    print(f"Productivity Score: {dept_data['productivity_score']:.2f}")
    print(f"Trend: {dept_data['trend_label']}")
    print(f"Attendance Status: {dept_data['attendance_alert']}")
    print(f"Workload Status: {dept_data['workload_alert']}")
    print(f"AI Insight: {dept_data['ai_insight']}")
    
    print("\nKey Metrics:")
    print(f"  • Attendance Rate: {dept_data['avg_attendance_rate']:.1f}% ({dept_data['attendance_category']})")
    print(f"  • Task Completion: {dept_data['task_completion_rate']:.1f}%")
    print(f"  • Performance Rating: {dept_data['avg_performance_rating']:.2f}/5")
    print(f"  • Late Check-ins: {dept_data['avg_late_checkins']:.1f}")
    print(f"  • Work Hours: {dept_data['avg_work_hours']:.1f}")
    print(f"  • Engagement Score: {dept_data['engagement_score']:.1f}")

print("\n" + "="*80)
print("AI SYSTEM EXECUTION COMPLETE")
print("="*80)
