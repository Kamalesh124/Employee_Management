import requests
import json
from datetime import datetime, timedelta
import time

# Base URL for Spring Boot application
BASE_URL = "http://localhost:8086"

def test_attendance_system():
    print("Testing Attendance System")
    print("=" * 50)
    
    # Test data
    signup_data = {
        "name": "Test Employee",
        "email": "testemployee1@example.com",
        "password": "password123",
        "role": "EMPLOYEE"
    }
    
    login_data = {
        "email": "testemployee1@example.com",
        "password": "password123"
    }
    
    hr_signup_data = {
        "name": "HR User",
        "email": "hr@example.com", 
        "password": "password123",
        "role": "HR"
    }
    
    hr_login_data = {
        "email": "hr@example.com",
        "password": "password123"
    }
    
    try:
        # 1. Test Employee Signup
        print("1. Testing Employee Signup...")
        signup_response = requests.post(f"{BASE_URL}/auth/signup", json=signup_data)
        print(f"   Status: {signup_response.status_code}")
        if signup_response.status_code == 200:
            print(f"   Response: {signup_response.text}")
        else:
            print(f"   Error: {signup_response.text}")
        
        # 2. Test Employee Login
        print("\n2. Testing Employee Login...")
        login_response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        print(f"   Status: {login_response.status_code}")
        
        if login_response.status_code == 200:
            login_result = login_response.json()
            token = login_result.get("token")
            print(f"   Login successful! Token: {token[:50]}..." if token else "   No token received")
            
            if token:
                headers = {"Authorization": f"Bearer {token}"}
                
                # 3. Test Check-in
                print("\n3. Testing Check-in...")
                checkin_response = requests.post(f"{BASE_URL}/employee/attendance/checkin", headers=headers)
                print(f"   Status: {checkin_response.status_code}")
                if checkin_response.status_code == 200:
                    checkin_result = checkin_response.json()
                    print(f"   Check-in successful!")
                    print(f"   Employee ID: {checkin_result.get('employeeId')}")
                    print(f"   Date: {checkin_result.get('date')}")
                    print(f"   Check-in Time: {checkin_result.get('checkInTime')}")
                else:
                    print(f"   Check-in failed: {checkin_response.text}")
                
                # Wait a moment for realistic work duration
                print("\n   Waiting 3 seconds to simulate work time...")
                time.sleep(3)
                
                # 4. Test Check-out
                print("\n4. Testing Check-out...")
                checkout_response = requests.post(f"{BASE_URL}/employee/attendance/checkout", headers=headers)
                print(f"   Status: {checkout_response.status_code}")
                if checkout_response.status_code == 200:
                    checkout_result = checkout_response.json()
                    print(f"   Check-out successful!")
                    print(f"   Work Duration: {checkout_result.get('workDuration')}")
                    print(f"   Check-out Time: {checkout_result.get('checkOutTime')}")
                else:
                    print(f"   Check-out failed: {checkout_response.text}")
                
                # 5. Test Attendance History
                print("\n5. Testing Attendance History...")
                history_response = requests.get(f"{BASE_URL}/employee/attendance/history", headers=headers)
                print(f"   Status: {history_response.status_code}")
                if history_response.status_code == 200:
                    history_result = history_response.json()
                    print(f"   History retrieved! Found {len(history_result)} records")
                    for record in history_result:
                        print(f"   - Date: {record.get('date')}, Duration: {record.get('workDuration')}, Status: {record.get('status')}")
                else:
                    print(f"   History failed: {history_response.text}")
        else:
            print(f"   Login failed: {login_response.text}")
    
    except Exception as e:
        print(f"Employee test error: {e}")
    
    # Test HR functionality
    try:
        print("\n" + "=" * 50)
        print("Testing HR Functionality")
        print("=" * 50)
        
        # 6. Test HR Signup
        print("6. Testing HR Signup...")
        hr_signup_response = requests.post(f"{BASE_URL}/auth/signup", json=hr_signup_data)
        print(f"   Status: {hr_signup_response.status_code}")
        if hr_signup_response.status_code == 200:
            print(f"   Response: {hr_signup_response.text}")
        else:
            print(f"   Error: {hr_signup_response.text}")
        
        # 7. Test HR Login
        print("\n7. Testing HR Login...")
        hr_login_response = requests.post(f"{BASE_URL}/auth/login", json=hr_login_data)
        print(f"   Status: {hr_login_response.status_code}")
        
        if hr_login_response.status_code == 200:
            hr_login_result = hr_login_response.json()
            hr_token = hr_login_result.get("token")
            print(f"   HR Login successful! Token: {hr_token[:50]}..." if hr_token else "   No token received")
            
            if hr_token:
                hr_headers = {"Authorization": f"Bearer {hr_token}"}
                
                # 8. Test HR Anomaly Analysis
                print("\n8. Testing HR Anomaly Analysis...")
                anomaly_data = {
                    "startDate": "2026-03-01",
                    "endDate": "2026-03-14"
                }
                
                anomaly_response = requests.post(f"{BASE_URL}/hr/attendance/anomaly-check", 
                                               json=anomaly_data, headers=hr_headers)
                print(f"   Status: {anomaly_response.status_code}")
                if anomaly_response.status_code == 200:
                    anomaly_result = anomaly_response.json()
                    print(f"   Anomaly analysis successful! Found {len(anomaly_result)} records")
                    for record in anomaly_result:
                        print(f"   - Employee: {record.get('employee')}, Status: {record.get('status')}, Risk Score: {record.get('riskScore')}")
                else:
                    print(f"   Anomaly analysis failed: {anomaly_response.text}")
                
                # 9. Test Quick Anomaly Analysis
                print("\n9. Testing Quick Anomaly Analysis (Last 7 days)...")
                quick_response = requests.get(f"{BASE_URL}/hr/attendance/anomaly-check/quick", headers=hr_headers)
                print(f"   Status: {quick_response.status_code}")
                if quick_response.status_code == 200:
                    quick_result = quick_response.json()
                    print(f"   Quick analysis successful! Found {len(quick_result)} records")
                else:
                    print(f"   Quick analysis failed: {quick_response.text}")
        else:
            print(f"   HR Login failed: {hr_login_response.text}")
            
    except Exception as e:
        print(f"HR test error: {e}")
    
    print("\n" + "=" * 50)
    print("Testing Complete!")
    print("=" * 50)

if __name__ == "__main__":
    test_attendance_system()