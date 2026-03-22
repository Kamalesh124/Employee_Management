from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import pandas as pd
from datetime import datetime
import os

app = FastAPI(title="Employee Performance Prediction API")

model_path = os.path.abspath("employee_perf_classifier.pkl")
print("Trying to load model from:", model_path)

try:
    model_data = joblib.load(model_path)
    pipeline = model_data['pipeline']
    label_encoder = model_data['label_encoder']
    classes = model_data['classes']
    print("Model loaded successfully")
    print("Model type:", type(pipeline))
    print("Classes:", classes)
except Exception as e:
    print("Error loading model:", e)
    print("Attempting to retrain model...")
    
    try:
        import subprocess
        result = subprocess.run(['python', 'realistic_model.py'], capture_output=True, text=True)
        if result.returncode == 0:
            model_data = joblib.load(model_path)
            pipeline = model_data['pipeline']
            label_encoder = model_data['label_encoder']
            classes = model_data['classes']
            print("Model retrained and loaded successfully")
        else:
            print("Failed to retrain model:", result.stderr)
            pipeline = None
            label_encoder = None
            classes = None
    except Exception as retrain_error:
        print("Error during retraining:", retrain_error)
        pipeline = None
        label_encoder = None
        classes = None


class EmployeeData(BaseModel):
    Department: str
    Gender: str
    Age: int
    Job_Title: str
    Years_At_Company: int
    Education_Level: str
    Monthly_Salary: float
    Work_Hours_Per_Week: int
    Projects_Handled: int
    Overtime_Hours: int
    Sick_Days: int
    Remote_Work_Frequency: int
    Team_Size: int
    Training_Hours: int
    Promotions: int
    Employee_Satisfaction_Score: float


@app.get("/")
def home():
    return {
        "status": "API Running",
        "model_loaded": pipeline is not None,
        "model_path": model_path,
        "classes": list(classes) if classes is not None else None
    }


@app.post("/predict")
def predict_performance(data: EmployeeData):

    if pipeline is None:
        raise HTTPException(status_code=500, detail="Model not loaded")

    df = pd.DataFrame([data.dict()])

    df['Work_Intensity'] = df['Work_Hours_Per_Week'] + df['Overtime_Hours'] / 5
    df['Experience_Level'] = df['Years_At_Company'] * 0.5 + df['Age'] * 0.2
    df['Project_Load'] = df['Projects_Handled'] / (df['Team_Size'] + 1)
    df['Training_Impact'] = df['Training_Hours'] / (df['Years_At_Company'] + 1)

    prediction_encoded = pipeline.predict(df)[0]
    probabilities = pipeline.predict_proba(df)[0]
    
    prediction_label = label_encoder.inverse_transform([prediction_encoded])[0]

    return {
        "predicted_performance": str(prediction_label),
        "confidence": {str(cls): float(prob) for cls, prob in zip(classes, probabilities)},
        "timestamp": datetime.now().isoformat()
    }
