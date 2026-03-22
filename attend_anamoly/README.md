# Attendance Anomaly Detection System

An AI-powered system to detect unusual attendance patterns and generate HR alerts for employee monitoring.

## 📋 Overview

This system uses machine learning (Isolation Forest algorithm) to analyze employee attendance data and identify anomalous patterns. It provides both a standalone script and a REST API for real-time predictions.

## 🚀 Features

- **Anomaly Detection**: Identifies unusual attendance patterns using ML
- **HR Alert System**: Flags employees with 5+ anomalies in 30 days
- **Performance Analysis**: Comprehensive statistics and model effectiveness metrics
- **Employee Insights**: Top anomalous employees with detailed percentages
- **Distribution Analysis**: Categorizes employees by anomaly levels
- **REST API**: Real-time predictions via HTTP endpoints
- **Adaptive Training**: Uses last 60 days of data for model training
- **Multiple Risk Levels**: Normal, Slightly Unusual, Suspicious, Strong Anomaly

## 📁 Project Structure

```
├── Attendance_data.csv          # Input attendance data (899 records, 29 employees)
├── model.py                     # Main ML script for batch processing
├── api.py                       # FastAPI REST API server
├── requirement.txt              # Python dependencies
├── attendance_with_anomalies.csv # Generated results (daily anomaly status)
└── attendance_model.pkl         # Saved trained model (auto-generated)
```

## 🛠️ Installation

1. **Install Dependencies**
   ```bash
   pip install -r requirement.txt
   ```

2. **Verify Installation**
   ```bash
   python -c "import pandas, sklearn, fastapi; print('All dependencies installed!')"
   ```

## 📊 Data Format

Your input CSV should have these columns:
- `Att. Date`: Attendance date
- `InTime`: Check-in time (HH:MM format)
- `OutTime`: Check-out time (HH:MM format)
- `Work Dur.`: Work duration (HH:MM format)
- `OT`: Overtime duration (HH:MM format)
- `LateBy`: Late arrival time (HH:MM format)
- `EarlyGoingBy`: Early departure time (HH:MM format)
- `E_Name`: Employee name

## 🎯 Usage

### Option 1: Batch Processing (Recommended for daily analysis)

```bash
python model.py
```

**Output:**
- Console display with comprehensive performance analysis
- HR alerts for employees needing attention
- `attendance_with_anomalies.csv` with daily results

**Sample Output:**
```
============================================================
ANOMALY DETECTION PERFORMANCE ANALYSIS
============================================================

📊 DETECTION RESULTS:
Total records analyzed: 899
Normal records: 846 (94.1%)
Anomalous records: 53 (5.9%)

🎯 MODEL PERFORMANCE:
Expected contamination rate: 8.0%
Actual contamination rate: 5.9%
Difference: 2.1%

👥 EMPLOYEE-LEVEL ANALYSIS:
Total employees: 29
Average records per employee: 31.0
Average anomaly rate per employee: 5.9%

⚠️  TOP 5 EMPLOYEES BY ANOMALY COUNT:
   Kian: 19 anomalies (61.3%)
   Aadhya: 8 anomalies (25.8%)
   Samar: 5 anomalies (16.1%)
   Reyansh: 3 anomalies (9.7%)
   Advait: 2 anomalies (6.5%)

📈 ANOMALY DISTRIBUTION:
   Perfect attendance: 12 employees (41.4%)
   Very low anomalies: 13 employees (44.8%)
   Low anomalies: 2 employees (6.9%)
   Moderate anomalies: 1 employees (3.4%)
   High anomalies: 1 employees (3.4%)

==================================================
HR ALERTS - Employees with 5+ anomalies (last 30 days):
==================================================
⚠️  Aadhya: 8 anomalies
⚠️  Kian: 19 anomalies
⚠️  Samar: 5 anomalies

✅ SYSTEM EFFECTIVENESS:
Employees flagged for HR attention (≥5 anomalies): 3
Percentage of workforce needing attention: 10.3%
============================================================
```

### Option 2: REST API (For real-time predictions)

1. **Start the API Server**
   ```bash
   python -m uvicorn api:app --reload --port 9000
   ```

2. **API Endpoints**

   **GET /** - API Status
   ```bash
   curl http://localhost:9000/
   ```

   **POST /predict** - Predict Single Record
   ```bash
   curl -X POST "http://localhost:9000/predict" \
   -H "Content-Type: application/json" \
   -d '{
     "emp_name": "John Doe",
     "date": "2025-01-28",
     "in_time": "09:30",
     "out_time": "17:45",
     "work_dur": "08:15",
     "ot": "00:00",
     "late_by": "00:30",
     "early_by": "00:00"
   }'
   ```

   **GET /hr-alerts** - Current HR Alerts
   ```bash
   curl http://localhost:9000/hr-alerts
   ```

   **GET /stats** - Overall Statistics
   ```bash
   curl http://localhost:9000/stats
   ```

## 🧠 How It Works

### 1. Feature Engineering
The system converts raw attendance data into ML features:
- **Time Features**: In/out times converted to minutes
- **Duration Features**: Work hours, overtime hours
- **Behavioral Features**: Late minutes, early departure, absence flags
- **Pattern Features**: Absence spikes (rolling 5-day window)

### 2. Machine Learning Model
- **Algorithm**: Isolation Forest (unsupervised anomaly detection)
- **Training Data**: Last 60 days of attendance records
- **Contamination Rate**: 8% (expects ~8% of records to be anomalous)
- **Features Used**: 9 engineered features per record

### 3. Risk Assessment
- **Normal**: Regular attendance pattern
- **Slightly Unusual**: Minor deviations
- **Suspicious**: Notable irregularities  
- **Strong Anomaly**: Significant pattern violations

### 4. HR Alert System
- Monitors last 30 days of data
- Flags employees with 5+ anomalies
- Provides actionable insights for HR teams

## 📈 Current Results & Performance

**Dataset Statistics:**
- **Total Records**: 899
- **Total Employees**: 29
- **Anomalous Records**: 53 (5.9%)
- **Normal Records**: 846 (94.1%)

**Model Performance:**
- **Expected Contamination**: 8.0%
- **Actual Contamination**: 5.9%
- **Model Accuracy**: Conservative detection (2.1% difference)

**Employee Distribution:**
- **Perfect Attendance**: 12 employees (41.4%)
- **Very Low Anomalies**: 13 employees (44.8%)
- **Low Anomalies**: 2 employees (6.9%)
- **Moderate Anomalies**: 1 employee (3.4%)
- **High Anomalies**: 1 employee (3.4%)

**HR Alerts (Top Anomalous Employees):**
- **Kian**: 19 anomalies (61.3% anomaly rate)
- **Aadhya**: 8 anomalies (25.8% anomaly rate)
- **Samar**: 5 anomalies (16.1% anomaly rate)

**System Effectiveness:**
- **Employees Needing HR Attention**: 3 (10.3% of workforce)
- **Average Anomaly Rate**: 5.9% per employee
- **Average Records per Employee**: 31.0

**Good Performers (26 employees with <5 anomalies):**
Aarav, Advait, Anaya, Anika, Arjun, Aryan, Dev, Dhruv, Ira, Ishaan, Jiya, Kabir, Kiara, Krishna, Meera, Myra, Navya, Pari, Reyansh, Riya, Rudra, Saanvi, Shaurya, Tanish, Vihaan, Vivaan

## 🔧 Configuration

### Adjusting Alert Threshold
Edit `model.py` line 85:
```python
ALERT_THRESHOLD = 5  # Change this number
```

### Modifying Contamination Rate
Edit `api.py` or `model.py`:
```python
model = IsolationForest(contamination=0.08)  # 8% anomaly rate
```

### Changing Time Windows
- **Training Window**: Modify `timedelta(days=60)` in model training
- **Alert Window**: Modify `timedelta(days=30)` in HR alerts

## 🚨 Troubleshooting

**Common Issues:**

1. **File Not Found Error**
   - Ensure `Attendance_data.csv` exists in the project directory
   - Check file name spelling (case-sensitive)

2. **API Won't Start**
   - Check if port 9000 is available
   - Try different port: `--port 9001`

3. **Import Errors**
   - Reinstall dependencies: `pip install -r requirement.txt`
   - Check Python version (requires 3.7+)

4. **Date Parsing Warnings**
   - These are harmless warnings about date format detection
   - Data is still processed correctly

## 📝 API Response Examples

**Prediction Response:**
```json
{
  "emp_name": "John Doe",
  "date": "2025-01-28",
  "status": "Normal",
  "risk_score": 0.045,
  "features": {
    "in_time_minutes": 570,
    "work_hours": 8.25,
    "late_minutes": 30,
    "absence_flag": 0
  }
}
```

**HR Alerts Response:**
```json
{
  "total_alerts": 3,
  "employees": [
    {"emp_name": "Aadhya", "anomaly_count": 8},
    {"emp_name": "Kian", "anomaly_count": 19},
    {"emp_name": "Samar", "anomaly_count": 5}
  ]
}
```

## 🔮 Future Enhancements

- **Dashboard**: Web-based visualization interface
- **Email Alerts**: Automatic HR notifications
- **Historical Trends**: Long-term pattern analysis
- **Custom Rules**: Configurable business logic
- **Integration**: HRMS system connectivity

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Verify all dependencies are installed correctly
3. Ensure input data format matches requirements
4. Check console output for detailed error messages

---

**Last Updated**: January 28, 2025  
**Version**: 1.0.0  
**Python Version**: 3.7+