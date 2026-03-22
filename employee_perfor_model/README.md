# Employee Performance Prediction API

A machine learning-powered REST API that predicts employee performance based on various workplace metrics and personal attributes. The system uses XGBoost classifier to categorize employees into three performance levels: "Needs Improvement", "Average Performer", and "High Performer".

## Project Overview

This project implements an end-to-end machine learning solution for HR analytics, featuring:
- Advanced feature engineering with HR-relevant metrics
- Robust XGBoost model with class imbalance handling
- FastAPI-based REST API for real-time predictions
- Automatic model retraining capabilities
- Comprehensive error handling and logging

## Model Performance

- **Test Accuracy**: 82.6%
- **Cross-Validation Accuracy**: 82.5%
- **Classes**: 3 performance categories
- **Algorithm**: XGBoost with SMOTE for class balancing

### Detailed Performance Metrics

```
                    precision    recall  f1-score   support
Average Performer       0.70      0.55      0.61      4995
High Performer          0.82      0.94      0.87      6973
Needs Improvement       0.89      0.90      0.90      8032

accuracy                                    0.83     20000
macro avg               0.80      0.80      0.80     20000
weighted avg            0.82      0.83      0.82     20000
```

## Project Structure

```
├── main.py                                          # FastAPI application
├── realistic_model.py                               # Model training script
├── requirements.txt                                 # Python dependencies
├── Extended_Employee_Performance_and_Productivity_Data.csv  # Training dataset
├── employee_perf_classifier.pkl                     # Trained model file
└── README.md                                        # Project documentation
```

## Features

### Input Features (16 attributes)
- **Department**: Employee's department
- **Gender**: Employee's gender
- **Age**: Employee's age
- **Job_Title**: Current job title
- **Years_At_Company**: Tenure at the company
- **Education_Level**: Highest education level
- **Monthly_Salary**: Monthly salary amount
- **Work_Hours_Per_Week**: Regular work hours per week
- **Projects_Handled**: Number of projects handled
- **Overtime_Hours**: Overtime hours worked
- **Sick_Days**: Number of sick days taken
- **Remote_Work_Frequency**: Frequency of remote work
- **Team_Size**: Size of the employee's team
- **Training_Hours**: Hours of training completed
- **Promotions**: Number of promotions received
- **Employee_Satisfaction_Score**: Employee satisfaction rating

### Engineered Features
The model automatically creates additional features during prediction:
- **Work_Intensity**: `Work_Hours_Per_Week + Overtime_Hours / 5`
- **Experience_Level**: `Years_At_Company * 0.5 + Age * 0.2`
- **Project_Load**: `Projects_Handled / (Team_Size + 1)`
- **Training_Impact**: `Training_Hours / (Years_At_Company + 1)`

## Installation

### Prerequisites
- Python 3.8 or higher
- pip package manager

### Setup Instructions

1. **Clone or download the project files**

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Train the model** (if not already trained):
   ```bash
   python realistic_model.py
   ```

4. **Start the API server**:
   ```bash
   uvicorn main:app --reload
   ```

The API will be available at `http://localhost:8000`

## API Usage

### Health Check
```http
GET /
```

**Response**:
```json
{
  "status": "API Running",
  "model_loaded": true,
  "model_path": "/path/to/employee_perf_classifier.pkl",
  "classes": ["Average Performer", "High Performer", "Needs Improvement"]
}
```

### Make Predictions
```http
POST /predict
```

**Request Body**:
```json
{
  "Department": "Engineering",
  "Gender": "Male",
  "Age": 30,
  "Job_Title": "Software Engineer",
  "Years_At_Company": 3,
  "Education_Level": "Bachelor's",
  "Monthly_Salary": 75000.0,
  "Work_Hours_Per_Week": 40,
  "Projects_Handled": 5,
  "Overtime_Hours": 10,
  "Sick_Days": 2,
  "Remote_Work_Frequency": 3,
  "Team_Size": 8,
  "Training_Hours": 40,
  "Promotions": 1,
  "Employee_Satisfaction_Score": 4.2
}
```

**Response**:
```json
{
  "predicted_performance": "High Performer",
  "confidence": {
    "Average Performer": 0.15,
    "High Performer": 0.75,
    "Needs Improvement": 0.10
  },
  "timestamp": "2024-01-28T10:30:45.123456"
}
```

## Model Architecture

### Data Processing Pipeline
1. **Data Loading**: Loads from CSV dataset
2. **Noise Addition**: Adds controlled noise to avoid overfitting
3. **Feature Engineering**: Creates HR-relevant derived features
4. **Data Cleaning**: Removes data leakage columns
5. **Preprocessing**: StandardScaler for numerical, OneHotEncoder for categorical
6. **Class Balancing**: SMOTE for handling imbalanced classes
7. **Model Training**: XGBoost with optimized hyperparameters

### XGBoost Configuration
```python
XGBClassifier(
    n_estimators=350,
    max_depth=6,
    learning_rate=0.04,
    subsample=0.85,
    colsample_bytree=0.85,
    gamma=0.2,
    reg_alpha=0.5,
    reg_lambda=1.0,
    eval_metric='mlogloss',
    random_state=42
)
```

## Key Technical Features

### Robust Model Loading
- Automatic model retraining if loading fails
- Comprehensive error handling
- Path debugging and validation

### Feature Engineering
- HR-domain specific metrics
- Automatic feature creation during prediction
- Consistent preprocessing pipeline

### API Design
- RESTful endpoints
- Pydantic data validation
- Detailed error messages
- Timestamp tracking

### Class Imbalance Handling
- SMOTE oversampling technique
- Stratified train-test split
- Cross-validation for robust evaluation

## Dependencies

### Core Libraries
- **FastAPI**: Modern web framework for building APIs
- **Uvicorn**: ASGI server for FastAPI
- **Pandas**: Data manipulation and analysis
- **NumPy**: Numerical computing
- **Scikit-learn**: Machine learning library
- **XGBoost**: Gradient boosting framework
- **Joblib**: Model serialization
- **Pydantic**: Data validation
- **Imbalanced-learn**: Tools for imbalanced datasets

### Version Requirements
```
fastapi>=0.100.0
uvicorn[standard]>=0.23.0
pandas>=2.0.0
numpy>=1.24.0
scikit-learn>=1.3.0
joblib>=1.3.0
pydantic>=2.0.0
python-multipart>=0.0.6
requests>=2.31.0
xgboost>=2.0.0
lightgbm>=4.0.0
imbalanced-learn>=0.11.0
```

## Usage Examples

### Python Client Example
```python
import requests

# API endpoint
url = "http://localhost:8000/predict"

# Employee data
employee_data = {
    "Department": "Sales",
    "Gender": "Female",
    "Age": 28,
    "Job_Title": "Sales Manager",
    "Years_At_Company": 2,
    "Education_Level": "Master's",
    "Monthly_Salary": 65000.0,
    "Work_Hours_Per_Week": 45,
    "Projects_Handled": 3,
    "Overtime_Hours": 5,
    "Sick_Days": 1,
    "Remote_Work_Frequency": 2,
    "Team_Size": 6,
    "Training_Hours": 30,
    "Promotions": 0,
    "Employee_Satisfaction_Score": 3.8
}

# Make prediction
response = requests.post(url, json=employee_data)
result = response.json()

print(f"Predicted Performance: {result['predicted_performance']}")
print(f"Confidence: {result['confidence']}")
```

### cURL Example
```bash
curl -X POST "http://localhost:8000/predict" \
     -H "Content-Type: application/json" \
     -d '{
       "Department": "Marketing",
       "Gender": "Male",
       "Age": 35,
       "Job_Title": "Marketing Director",
       "Years_At_Company": 5,
       "Education_Level": "Master'\''s",
       "Monthly_Salary": 85000.0,
       "Work_Hours_Per_Week": 50,
       "Projects_Handled": 8,
       "Overtime_Hours": 15,
       "Sick_Days": 3,
       "Remote_Work_Frequency": 1,
       "Team_Size": 12,
       "Training_Hours": 60,
       "Promotions": 2,
       "Employee_Satisfaction_Score": 4.5
     }'
```

## Development and Customization

### Retraining the Model
To retrain with new data:
1. Replace `Extended_Employee_Performance_and_Productivity_Data.csv` with your dataset
2. Run: `python realistic_model.py`
3. Restart the API server

### Modifying Features
To add or modify features:
1. Update the `EmployeeData` class in `main.py`
2. Modify feature engineering in both `realistic_model.py` and `main.py`
3. Retrain the model

### API Customization
- Add new endpoints in `main.py`
- Modify response format as needed
- Add authentication/authorization if required

## Troubleshooting

### Common Issues

1. **Model Loading Error**
   - Ensure `employee_perf_classifier.pkl` exists
   - Run `python realistic_model.py` to retrain

2. **Missing Dependencies**
   - Run `pip install -r requirements.txt`
   - Check Python version compatibility

3. **API Server Issues**
   - Check if port 8000 is available
   - Use `uvicorn main:app --port 8001` for different port

4. **Prediction Errors**
   - Verify all required fields are provided
   - Check data types match the schema

## Performance Considerations

- **Memory Usage**: Model requires ~50MB RAM
- **Prediction Speed**: ~10ms per prediction
- **Concurrent Requests**: Supports multiple simultaneous predictions
- **Scalability**: Can be deployed with multiple workers

## Future Enhancements

- Model versioning and A/B testing
- Real-time model updates
- Advanced feature importance analysis
- Integration with HR management systems
- Batch prediction endpoints
- Model explainability features

## License

This project is provided as-is for educational and commercial use.

## Support

For issues or questions, please check the troubleshooting section or review the code comments for detailed implementation notes.