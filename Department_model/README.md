# Department AI Intelligence System

A comprehensive AI-powered system for analyzing department performance, productivity, and attendance patterns using machine learning models and FastAPI.

## Project Overview

This system provides intelligent insights into department performance by analyzing various metrics including attendance rates, task completion, performance ratings, workload distribution, and engagement scores. It uses machine learning to predict productivity scores and categorize department performance levels.

## Features

### Core Analytics
- **Productivity Score Prediction**: ML-based regression model for productivity forecasting
- **Performance Categorization**: Classifies departments as "High Performing", "Stable", or "Needs Attention"
- **Trend Analysis**: Identifies improving, declining, or stable performance trends
- **Workload Assessment**: Detects overloaded, balanced, or underutilized departments

### Attendance Intelligence
- **Attendance Categorization**: Excellent (≥95%), Good (85-94%), Average (75-84%), Poor (<75%)
- **Attendance Alerts**: High Attendance, Normal, or Low Attendance warnings
- **Late Check-in Tracking**: Monitors punctuality patterns
- **Attendance-Performance Correlation**: Links attendance with overall performance

### AI Insights
- **Automated Recommendations**: AI-generated insights for each department
- **Multi-factor Analysis**: Considers performance, attendance, and workload together
- **Actionable Alerts**: Specific recommendations for improvement areas

## Project Structure

```
Department_AI_System/
├── README.md                               # Project documentation
├── requirement.txt                         # Python dependencies
├── dept_dataset.csv                        # Department data
├── dept_model.py                           # ML model training & analysis
├── main.py                                # FastAPI application
├── department_productivity_model.pkl       # Trained regression model
└── department_category_model.pkl          # Trained classification model
```

## Installation & Setup

### Prerequisites
- Python 3.8 or higher
- pip package manager

### 1. Install Dependencies
```bash
pip install -r requirement.txt
```

### 2. Train ML Models (Optional - models are pre-trained)
```bash
python dept_model.py
```

### 3. Start FastAPI Server
```bash
python -m uvicorn main:app --reload
```

## Usage

### Command Line Analysis
Run the complete department analysis:
```bash
python dept_model.py
```

This will:
- Load and process the dataset
- Train ML models
- Generate productivity scores and categories
- Analyze attendance patterns
- Display detailed results for each department

### API Usage

#### Start the API Server
```bash
python -m uvicorn main:app --reload
```

The server will start at: `http://127.0.0.1:8000`

#### Interactive Documentation
- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

#### API Endpoint

**POST** `/predict-department`

**Request Body:**
```json
{
  "avg_attendance_rate": 85.0,
  "avg_late_checkins": 3.0,
  "avg_leave_days": 1.5,
  "task_completion_rate": 80.0,
  "avg_performance_rating": 3.5,
  "avg_work_hours": 8.0,
  "task_overload_index": 1.2,
  "engagement_score": 75.0
}
```

**Response:**
```json
{
  "productivity_score": 74.07,
  "performance_category": "Stable",
  "trend": "Stable",
  "attendance_category": "Good",
  "attendance_alert": "Normal",
  "workload_status": "Balanced",
  "ai_insight": "Department stable",
  "attendance_details": {
    "rate": 85.0,
    "late_checkins": 3.0,
    "category": "Good"
  }
}
```

## Data Schema

### Input Features
| Field | Description | Range |
|-------|-------------|-------|
| `avg_attendance_rate` | Average attendance percentage | 0-100 |
| `avg_late_checkins` | Average late check-ins per month | 0+ |
| `avg_leave_days` | Average leave days taken | 0+ |
| `task_completion_rate` | Task completion percentage | 0-100 |
| `avg_performance_rating` | Performance rating | 1-5 |
| `avg_work_hours` | Average daily work hours | 0+ |
| `task_overload_index` | Workload intensity measure | 0+ |
| `engagement_score` | Employee engagement score | 0-100 |

### Output Categories

#### Performance Categories
- **High Performing**: Productivity score ≥ 80
- **Stable**: Productivity score 65-79
- **Needs Attention**: Productivity score < 65

#### Attendance Categories
- **Excellent**: ≥95% attendance
- **Good**: 85-94% attendance
- **Average**: 75-84% attendance
- **Poor**: <75% attendance

#### Workload Status
- **Overloaded**: Task overload index > 1.5
- **Balanced**: Task overload index 0.7-1.5
- **Underutilized**: Task overload index < 0.7

## Machine Learning Models

### 1. Regression Model (Productivity Prediction)
- **Algorithm**: Random Forest Regressor
- **Purpose**: Predicts numerical productivity scores
- **Performance**: MAE ~1.33
- **Features**: 8 input variables

### 2. Classification Model (Performance Categorization)
- **Algorithm**: Random Forest Classifier
- **Purpose**: Categorizes department performance levels
- **Performance**: 97.5% accuracy
- **Classes**: 3 performance categories

## Configuration

### Environment Variables
No environment variables required for basic setup.

### Model Parameters
- **Random Forest Trees**: 150 estimators
- **Random State**: 42 (for reproducibility)
- **Test Split**: 20% of data for validation

## Sample Results

### Terminal Output Example
```
DEPARTMENT 2
----------------------------------------
Performance Category: High Performing
Productivity Score: 84.09
Trend: Stable
Attendance Status: High Attendance
Workload Status: Balanced
AI Insight: Excellent attendance & performance

Key Metrics:
  • Attendance Rate: 98.6% (Excellent)
  • Task Completion: 80.0%
  • Performance Rating: 3.81/5
  • Late Check-ins: 0.7
  • Work Hours: 6.3
  • Engagement Score: 86.3
```

## Testing Examples

### Using cURL

#### Test High-Performing Department
```bash
curl -X POST "http://127.0.0.1:8000/predict-department" \
  -H "Content-Type: application/json" \
  -d '{
    "avg_attendance_rate": 96.0,
    "avg_late_checkins": 1.0,
    "avg_leave_days": 0.5,
    "task_completion_rate": 90.0,
    "avg_performance_rating": 4.5,
    "avg_work_hours": 8.0,
    "task_overload_index": 1.0,
    "engagement_score": 88.0
  }'
```

#### Test Department with Issues
```bash
curl -X POST "http://127.0.0.1:8000/predict-department" \
  -H "Content-Type: application/json" \
  -d '{
    "avg_attendance_rate": 72.0,
    "avg_late_checkins": 12.0,
    "avg_leave_days": 4.0,
    "task_completion_rate": 60.0,
    "avg_performance_rating": 2.5,
    "avg_work_hours": 6.5,
    "task_overload_index": 0.6,
    "engagement_score": 55.0
  }'
```

## Testing with Postman

### Quick Setup Guide

1. **Create New Request**
   - Open Postman
   - Click "New" → "Request"
   - Name it "Department AI Test"

2. **Configure Request**
   - Method: `POST`
   - URL: `http://127.0.0.1:8000/predict-department`

3. **Set Headers**
   - Go to "Headers" tab
   - Add: `Content-Type` = `application/json`

4. **Add Request Body**
   - Go to "Body" tab
   - Select "raw" and "JSON"
   - Use any test case below

### Postman Test Cases

#### Test Case 1: High-Performing Department
```json
{
  "avg_attendance_rate": 96.0,
  "avg_late_checkins": 1.0,
  "avg_leave_days": 0.5,
  "task_completion_rate": 90.0,
  "avg_performance_rating": 4.5,
  "avg_work_hours": 8.0,
  "task_overload_index": 1.0,
  "engagement_score": 88.0
}
```

**Expected Response:**
```json
{
  "productivity_score": 88.44,
  "performance_category": "High Performing",
  "trend": "Improving",
  "attendance_category": "Excellent",
  "attendance_alert": "High Attendance",
  "workload_status": "Balanced",
  "ai_insight": "Excellent attendance & performance",
  "attendance_details": {
    "rate": 96.0,
    "late_checkins": 1.0,
    "category": "Excellent"
  }
}
```

#### Test Case 2: Department with Attendance Issues
```json
{
  "avg_attendance_rate": 72.0,
  "avg_late_checkins": 12.0,
  "avg_leave_days": 4.0,
  "task_completion_rate": 60.0,
  "avg_performance_rating": 2.5,
  "avg_work_hours": 6.5,
  "task_overload_index": 0.6,
  "engagement_score": 55.0
}
```

**Expected Response:**
```json
{
  "productivity_score": 62.82,
  "performance_category": "Needs Attention",
  "trend": "Declining",
  "attendance_category": "Poor",
  "attendance_alert": "Low Attendance",
  "workload_status": "Underutilized",
  "ai_insight": "Performance declining, Low attendance concern",
  "attendance_details": {
    "rate": 72.0,
    "late_checkins": 12.0,
    "category": "Poor"
  }
}
```

#### Test Case 3: Overloaded Department
```json
{
  "avg_attendance_rate": 88.0,
  "avg_late_checkins": 3.0,
  "avg_leave_days": 1.5,
  "task_completion_rate": 75.0,
  "avg_performance_rating": 3.8,
  "avg_work_hours": 10.5,
  "task_overload_index": 2.2,
  "engagement_score": 70.0
}
```

**Expected Response:**
```json
{
  "productivity_score": 68.64,
  "performance_category": "Stable",
  "trend": "Stable",
  "attendance_category": "Good",
  "attendance_alert": "Normal",
  "workload_status": "Overloaded",
  "ai_insight": "Team overloaded",
  "attendance_details": {
    "rate": 88.0,
    "late_checkins": 3.0,
    "category": "Good"
  }
}
```

#### Test Case 4: Average Department
```json
{
  "avg_attendance_rate": 85.0,
  "avg_late_checkins": 3.0,
  "avg_leave_days": 1.5,
  "task_completion_rate": 80.0,
  "avg_performance_rating": 3.5,
  "avg_work_hours": 8.0,
  "task_overload_index": 1.2,
  "engagement_score": 75.0
}
```

### Import Postman Collection

For convenience, you can create your own Postman collection with the test cases above, or use the interactive API documentation at `http://127.0.0.1:8000/docs` for testing.

## Troubleshooting

### Common Issues

1. **ModuleNotFoundError**: Ensure all dependencies are installed
   ```bash
   pip install -r requirement.txt
   ```

2. **Port Already in Use**: Change the port number
   ```bash
   python -m uvicorn main:app --reload --port 8001
   ```

3. **Model Files Missing**: Run the training script
   ```bash
   python dept_model.py
   ```

### Dependencies
- pandas==2.2.2
- numpy==1.26.4
- scikit-learn==1.5.0
- joblib==1.4.2
- fastapi
- uvicorn

## Quick Start Commands

```bash
# 1. Install dependencies
pip install -r requirement.txt

# 2. Run complete analysis
python dept_model.py

# 3. Start API server
python -m uvicorn main:app --reload

# 4. Test API (in another terminal)
curl -X GET "http://127.0.0.1:8000/docs"
```

## API Documentation

Once the server is running, visit:
- **Interactive API Docs**: http://127.0.0.1:8000/docs
- **Alternative Docs**: http://127.0.0.1:8000/redoc

## Use Cases

1. **HR Analytics**: Monitor department performance trends
2. **Resource Planning**: Identify overloaded or underutilized teams
3. **Attendance Management**: Track and improve attendance patterns
4. **Performance Optimization**: Get AI-driven insights for improvements
5. **Predictive Analytics**: Forecast department productivity scores

## Future Enhancements

- Real-time data integration
- Advanced visualization dashboard
- Email/SMS alert system
- Historical trend analysis
- Multi-company support
- Custom ML model training interface

## License

This project is open source and available under the MIT License.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

For issues and questions, please create an issue in the repository or contact the development team.

---

**Built with Python, FastAPI, and scikit-learn**