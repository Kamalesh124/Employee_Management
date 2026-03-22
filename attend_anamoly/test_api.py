import requests
import json
from datetime import datetime, timedelta

# Test data
test_data = {
    "attendance_data": [
        {
            "emp_name": "Kamalesh",
            "date": "2026-03-14",
            "in_time": "09:20",
            "out_time": "17:30",
            "work_dur": "08:10",
            "ot": "00:00",
            "late_by": "00:20",
            "early_by": "00:00"
        },
        {
            "emp_name": "Rahul",
            "date": "2026-03-13",
            "in_time": "09:00",
            "out_time": "17:30",
            "work_dur": "08:30",
            "ot": "00:30",
            "late_by": "00:00",
            "early_by": "00:00"
        },
        {
            "emp_name": "Priya",
            "date": "2026-03-12",
            "in_time": "11:30",
            "out_time": "15:00",
            "work_dur": "03:30",
            "ot": "00:00",
            "late_by": "02:30",
            "early_by": "02:30"
        }
    ]
}

def test_api():
    base_url = "http://127.0.0.1:8083"
    
    # Test health endpoint
    try:
        response = requests.get(f"{base_url}/health")
        print("Health Check:", response.json())
    except Exception as e:
        print(f"Health check failed: {e}")
        return
    
    # Test prediction endpoint
    try:
        response = requests.post(
            f"{base_url}/predict",
            json=test_data,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            results = response.json()
            print("\nPrediction Results:")
            print("-" * 50)
            for result in results:
                status = "ANOMALY" if result["anomaly"] else "NORMAL"
                print(f"Employee: {result['employee']}")
                print(f"Status: {status}")
                print(f"Risk Score: {result['risk_score']}")
                print("-" * 30)
        else:
            print(f"Prediction failed: {response.status_code}")
            print(response.text)
            
    except Exception as e:
        print(f"Prediction test failed: {e}")

if __name__ == "__main__":
    test_api()