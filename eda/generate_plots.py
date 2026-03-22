"""
EDA Plot Generator — runs from the eda/ folder
Generates 6 plots (2 per AI model) into eda/plots/
and copies them to frontend/public/eda/ for the dashboard.

Run: python eda/generate_plots.py
"""
import pandas as pd
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from sklearn.ensemble import IsolationForest
import os, shutil

# ── Paths (relative to repo root, script is called from root) ──
ROOT    = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLOTS   = os.path.join(ROOT, "eda", "plots")
PUBLIC  = os.path.join(ROOT, "frontend", "public", "eda")
os.makedirs(PLOTS,  exist_ok=True)
os.makedirs(PUBLIC, exist_ok=True)

# ── Theme ──
DARK_BG = "#0f0f1e"
CARD_BG = "#1a1a2e"
VIOLET  = "#8b5cf6"
BLUE    = "#38bdf8"
GREEN   = "#34d399"
AMBER   = "#f59e0b"
RED     = "#f87171"
TEXT    = "#ffffff"
SUB     = "#9ca3af"

def style_ax(ax, title):
    ax.set_facecolor(CARD_BG)
    ax.tick_params(colors=SUB, labelsize=9)
    for spine in ax.spines.values():
        spine.set_edgecolor("#2d2d4e")
    if ax.get_xlabel(): ax.xaxis.label.set_color(SUB)
    if ax.get_ylabel(): ax.yaxis.label.set_color(SUB)
    ax.set_title(title, color=TEXT, fontsize=12, fontweight="bold", pad=12)

def save(fig, name):
    fig.patch.set_facecolor(DARK_BG)
    fig.tight_layout(pad=2)
    dest_eda    = os.path.join(PLOTS,  name)
    dest_public = os.path.join(PUBLIC, name)
    fig.savefig(dest_eda, dpi=130, bbox_inches="tight", facecolor=DARK_BG)
    shutil.copy(dest_eda, dest_public)
    plt.close(fig)
    print(f"  ✓ {name}")

# ══════════════════════════════════════════════
# 1. ATTENDANCE ANOMALY MODEL
# ══════════════════════════════════════════════
print("\n[1/3] Attendance Anomaly Model")

df = pd.read_csv(os.path.join(ROOT, "attend_anamoly", "Attendance_data.csv"))
df = df.rename(columns={
    "Att. Date": "date", "InTime": "in_time", "OutTime": "out_time",
    "Work Dur.": "work_dur", "OT": "ot",
    "LateBy": "late_by", "EarlyGoingBy": "early_by", "E_Name": "emp_name"
})
df["date"] = pd.to_datetime(df["date"], errors="coerce")

def t2m(t):
    try: h, m = map(int, str(t).split(":")); return h*60+m
    except: return 0

def d2h(d):
    try: h, m = map(int, str(d).split(":")); return h + m/60
    except: return 0

df["in_min"]        = df["in_time"].apply(t2m)
df["work_hours"]    = df["work_dur"].apply(d2h)
df["ot_hours"]      = df["ot"].apply(d2h)
df["late_minutes"]  = df["late_by"].apply(d2h) * 60
df["early_minutes"] = df["early_by"].apply(d2h) * 60
df["absence_flag"]  = (df["in_min"] == 0).astype(int)
df["irregular_hrs"] = df["work_hours"].apply(lambda x: 1 if x < 6 or x > 11 else 0)
df = df.sort_values(["emp_name", "date"])
df["absence_spike"] = (
    df.groupby("emp_name")["absence_flag"].rolling(5).sum().reset_index(0, drop=True)
)

feat_cols = ["in_min","work_hours","ot_hours","late_minutes","early_minutes",
             "absence_flag","absence_spike","irregular_hrs"]
iso = IsolationForest(contamination=0.08, random_state=42)
df["anomaly"] = iso.fit_predict(df[feat_cols].fillna(0))
df["status"]  = df["anomaly"].map({1: "Normal", -1: "Anomalous"})

# Plot A1 — Anomaly rate per employee
emp = df.groupby("emp_name").agg(
    total=("status","count"),
    anom=("status", lambda x: (x=="Anomalous").sum())
).reset_index()
emp["rate"] = emp["anom"] / emp["total"] * 100
emp = emp.nlargest(12, "total").sort_values("rate", ascending=True)

fig, ax = plt.subplots(figsize=(7, 4.5))
colors = [RED if r > 15 else AMBER if r > 5 else GREEN for r in emp["rate"]]
bars = ax.barh(emp["emp_name"], emp["rate"], color=colors, height=0.6)
for bar, val in zip(bars, emp["rate"]):
    ax.text(bar.get_width()+0.3, bar.get_y()+bar.get_height()/2,
            f"{val:.1f}%", va="center", color=TEXT, fontsize=8)
ax.set_xlabel("Anomaly Rate (%)")
ax.axvline(5, color=AMBER, linestyle="--", alpha=0.5, linewidth=1)
patches = [mpatches.Patch(color=GREEN, label="Normal (<5%)"),
           mpatches.Patch(color=AMBER, label="Watch (5–15%)"),
           mpatches.Patch(color=RED,   label="Alert (>15%)")]
ax.legend(handles=patches, loc="lower right", fontsize=7,
          facecolor=CARD_BG, edgecolor="#2d2d4e", labelcolor=TEXT)
style_ax(ax, "Employee Anomaly Rate")
save(fig, "att_anomaly_rate.png")

# Plot A2 — Work hours: Normal vs Anomalous
fig, ax = plt.subplots(figsize=(7, 4))
bins = np.linspace(0, 12, 30)
ax.hist(df[df["status"]=="Normal"]["work_hours"],    bins=bins, color=VIOLET, alpha=0.7, label="Normal",    edgecolor="none")
ax.hist(df[df["status"]=="Anomalous"]["work_hours"], bins=bins, color=RED,    alpha=0.7, label="Anomalous", edgecolor="none")
ax.set_xlabel("Work Hours"); ax.set_ylabel("Count")
ax.legend(facecolor=CARD_BG, edgecolor="#2d2d4e", labelcolor=TEXT, fontsize=9)
style_ax(ax, "Work Hours: Normal vs Anomalous")
save(fig, "att_workhours_dist.png")

# ══════════════════════════════════════════════
# 2. DEPARTMENT MODEL  (IDs 1–10, no names)
# ══════════════════════════════════════════════
print("\n[2/3] Department Intelligence Model")

df_d = pd.read_csv(os.path.join(ROOT, "Department_model", "dept_dataset.csv"))
df_d["productivity_score"] = (
    0.3 * df_d["avg_attendance_rate"] +
    0.3 * df_d["task_completion_rate"] +
    0.4 * (df_d["avg_performance_rating"] * 20)
)
def perf_cat(s):
    if s >= 80: return "High Performing"
    elif s >= 65: return "Stable"
    else: return "Needs Attention"
df_d["category"] = df_d["productivity_score"].apply(perf_cat)

CAT_COLORS = {"High Performing": GREEN, "Stable": BLUE, "Needs Attention": RED}

# Plot D1 — Performance category donut
cat_counts = df_d["category"].value_counts()
fig, ax = plt.subplots(figsize=(5.5, 4.5))
ax.set_facecolor(DARK_BG)
wedges, texts, autotexts = ax.pie(
    cat_counts.values,
    labels=cat_counts.index,
    colors=[CAT_COLORS.get(c, VIOLET) for c in cat_counts.index],
    autopct="%1.0f%%", startangle=140,
    wedgeprops=dict(width=0.55, edgecolor=DARK_BG, linewidth=2),
    textprops=dict(color=TEXT, fontsize=9)
)
for at in autotexts:
    at.set_color(DARK_BG); at.set_fontweight("bold"); at.set_fontsize(9)
ax.set_title("Dept Performance Distribution", color=TEXT, fontsize=12, fontweight="bold", pad=12)
save(fig, "dept_performance_dist.png")

# Plot D2 — Attendance rate vs Productivity (scatter + trend)
fig, ax = plt.subplots(figsize=(7, 4.5))
ax.scatter(df_d["avg_attendance_rate"], df_d["productivity_score"],
           c=[CAT_COLORS.get(c, VIOLET) for c in df_d["category"]],
           alpha=0.7, s=40, edgecolors="none")
z  = np.polyfit(df_d["avg_attendance_rate"], df_d["productivity_score"], 1)
xs = np.linspace(df_d["avg_attendance_rate"].min(), df_d["avg_attendance_rate"].max(), 100)
ax.plot(xs, np.poly1d(z)(xs), color=AMBER, linewidth=1.5, linestyle="--", alpha=0.8)
ax.set_xlabel("Avg Attendance Rate (%)"); ax.set_ylabel("Productivity Score")
ax.legend(handles=[mpatches.Patch(color=c, label=l) for l, c in CAT_COLORS.items()],
          fontsize=8, facecolor=CARD_BG, edgecolor="#2d2d4e", labelcolor=TEXT)
style_ax(ax, "Attendance Rate vs Productivity Score")
save(fig, "dept_attendance_vs_productivity.png")

# ══════════════════════════════════════════════
# 3. EMPLOYEE PERFORMANCE MODEL
#    Departments: IT, Finance, Customer Support,
#    Engineering, Marketing, HR, Operations, Sales, Legal
# ══════════════════════════════════════════════
print("\n[3/3] Employee Performance Model")

df_p = pd.read_csv(os.path.join(ROOT, "employee_perfor_model",
                                "Extended_Employee_Performance_and_Productivity_Data.csv"))
df_p["Perf_Label"] = pd.cut(
    df_p["Performance_Score"], bins=[0, 2.5, 3.75, 5],
    labels=["Needs Improvement", "Average Performer", "High Performer"]
)
PERF_COLORS = {"High Performer": GREEN, "Average Performer": BLUE, "Needs Improvement": RED}

# Plot P1 — Performance class distribution
lc = df_p["Perf_Label"].value_counts()
fig, ax = plt.subplots(figsize=(6, 4))
bars = ax.bar(lc.index.astype(str), lc.values,
              color=[PERF_COLORS.get(str(l), VIOLET) for l in lc.index],
              width=0.5, edgecolor="none")
for bar, val in zip(bars, lc.values):
    ax.text(bar.get_x()+bar.get_width()/2, bar.get_height()+100,
            f"{val:,}", ha="center", color=TEXT, fontsize=9, fontweight="bold")
ax.set_ylabel("Employee Count"); ax.set_ylim(0, lc.max()*1.15)
style_ax(ax, "Performance Class Distribution")
save(fig, "perf_class_dist.png")

# Plot P2 — Avg satisfaction score per department (9 named depts)
dept_sat = (
    df_p.groupby("Department")["Employee_Satisfaction_Score"]
    .mean()
    .sort_values(ascending=True)
    .reset_index()
)
fig, ax = plt.subplots(figsize=(7, 4.5))
bar_colors = [GREEN if v >= 3.5 else AMBER if v >= 3.0 else RED
              for v in dept_sat["Employee_Satisfaction_Score"]]
bars = ax.barh(dept_sat["Department"], dept_sat["Employee_Satisfaction_Score"],
               color=bar_colors, height=0.6)
for bar, val in zip(bars, dept_sat["Employee_Satisfaction_Score"]):
    ax.text(bar.get_width()+0.02, bar.get_y()+bar.get_height()/2,
            f"{val:.2f}", va="center", color=TEXT, fontsize=8)
ax.set_xlabel("Avg Satisfaction Score (1–5)")
ax.axvline(3.5, color=AMBER, linestyle="--", alpha=0.5, linewidth=1)
style_ax(ax, "Avg Satisfaction Score by Department")
save(fig, "perf_dept_satisfaction.png")

print(f"\nDone — 6 plots saved to:\n  {PLOTS}\n  {PUBLIC}")
