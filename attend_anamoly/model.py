import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from datetime import timedelta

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

feature_cols = [
    "in_min", "out_min", "work_hours", "ot_hours",
    "late_minutes", "early_minutes",
    "absence_flag", "absence_spike", "irregular_hours"
]

train_features = recent_df[feature_cols].fillna(0)

model = IsolationForest(contamination=0.08, random_state=42)
model.fit(train_features)

all_features = df[feature_cols].fillna(0)
df["anomaly_flag"] = model.predict(all_features)

df["status"] = df["anomaly_flag"].apply(
    lambda x: "Anomalous" if x == -1 else "Normal"
)

df[["emp_name", "date", "status"]].to_csv("attendance_with_anomalies.csv", index=False)

last_30_days = df[df["date"] >= latest_date - timedelta(days=30)]

anomaly_counts = (
    last_30_days[last_30_days["status"] == "Anomalous"]
    .groupby("emp_name")
    .size()
    .reset_index(name="anomaly_count")
)

ALERT_THRESHOLD = 5

alerts = anomaly_counts[anomaly_counts["anomaly_count"] >= ALERT_THRESHOLD]
alerts["HR_alert"] = "Yes"

print("="*60)
print("ANOMALY DETECTION PERFORMANCE ANALYSIS")
print("="*60)

total_records = len(df)
normal_count = len(df[df["status"] == "Normal"])
anomalous_count = len(df[df["status"] == "Anomalous"])

print(f"\nDETECTION RESULTS:")
print(f"Total records analyzed: {total_records}")
print(f"Normal records: {normal_count} ({normal_count/total_records*100:.1f}%)")
print(f"Anomalous records: {anomalous_count} ({anomalous_count/total_records*100:.1f}%)")

contamination_rate = anomalous_count / total_records
expected_contamination = 0.08

print(f"\nMODEL PERFORMANCE:")
print(f"Expected contamination rate: {expected_contamination*100:.1f}%")
print(f"Actual contamination rate: {contamination_rate*100:.1f}%")
print(f"Difference: {abs(contamination_rate - expected_contamination)*100:.1f}%")

employee_stats = df.groupby("emp_name").agg({
    "status": ["count", lambda x: (x == "Anomalous").sum()]
}).round(2)

employee_stats.columns = ["total_records", "anomalies"]
employee_stats["anomaly_rate"] = (employee_stats["anomalies"] / employee_stats["total_records"] * 100).round(1)

print(f"\nEMPLOYEE-LEVEL ANALYSIS:")
print(f"Total employees: {len(employee_stats)}")
print(f"Average records per employee: {employee_stats['total_records'].mean():.1f}")
print(f"Average anomaly rate per employee: {employee_stats['anomaly_rate'].mean():.1f}%")

top_anomalous = employee_stats.nlargest(5, "anomalies")
print(f"\nTOP 5 EMPLOYEES BY ANOMALY COUNT:")
for emp, row in top_anomalous.iterrows():
    print(f"   {emp}: {int(row['anomalies'])} anomalies ({row['anomaly_rate']}%)")

print(f"\nANOMALY DISTRIBUTION:")
anomaly_ranges = [
    (0, 0, "Perfect attendance"),
    (1, 2, "Very low anomalies"),
    (3, 5, "Low anomalies"),
    (6, 10, "Moderate anomalies"),
    (11, float('inf'), "High anomalies")
]

for min_val, max_val, label in anomaly_ranges:
    if max_val == float('inf'):
        count = len(employee_stats[employee_stats["anomalies"] >= min_val])
    else:
        count = len(employee_stats[(employee_stats["anomalies"] >= min_val) & (employee_stats["anomalies"] <= max_val)])
    percentage = count / len(employee_stats) * 100
    print(f"   {label}: {count} employees ({percentage:.1f}%)")

print(f"\n" + "="*50)
print("HR ALERTS - Employees with 5+ anomalies (last 30 days):")
print("="*50)
if len(alerts) > 0:
    for _, row in alerts.iterrows():
        print(f"  {row['emp_name']}: {row['anomaly_count']} anomalies")
else:
    print("No employees require HR attention!")

print(f"\nSYSTEM EFFECTIVENESS:")
hr_threshold = 5
employees_needing_attention = len(employee_stats[employee_stats["anomalies"] >= hr_threshold])
print(f"Employees flagged for HR attention (>={hr_threshold} anomalies): {employees_needing_attention}")
print(f"Percentage of workforce needing attention: {employees_needing_attention/len(employee_stats)*100:.1f}%")

print("="*60)
print("Daily anomaly detection complete.")