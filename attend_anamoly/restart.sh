#!/bin/bash

# Kill any existing FastAPI process on port 8083
echo "Stopping existing FastAPI service..."
lsof -ti:8083 | xargs kill -9 2>/dev/null || true

# Wait a moment
sleep 2

# Start the FastAPI service
echo "Starting FastAPI Attendance Anomaly Detection Service..."
python main.py
