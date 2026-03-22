# EmpAI — Employee Management System Frontend

A modern, glassmorphism-style SaaS dashboard built with React + Vite + TailwindCSS.

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Start the development server
```bash
npm run dev
```

The app will run at `http://localhost:5173`

---

## 🔌 Backend Requirements

Make sure these services are running before using the app:

| Service | Port | Command |
|---|---|---|
| Spring Boot | 8086 | `mvn spring-boot:run` |
| Department AI | 8081 | `python main.py` (in `Department_model/`) |
| Performance AI | 8082 | `python main.py` (in `employee_perfor_model/`) |
| Attendance AI | 8083 | `python main.py` (in `attend_anamoly/`) |

---

## 📁 Project Structure

```
src/
├── components/
│   ├── Sidebar.jsx        # Navigation sidebar
│   ├── Navbar.jsx         # Top navbar
│   ├── DashboardCard.jsx  # Stat card component
│   ├── EmployeeTable.jsx  # Employee data table
│   └── EmployeeForm.jsx   # Reusable employee form
├── pages/
│   ├── Login.jsx          # Login with glassmorphism
│   ├── Dashboard.jsx      # Main dashboard + charts
│   ├── Employees.jsx      # Employee list + search
│   ├── AddEmployee.jsx    # Create employee
│   ├── EditEmployee.jsx   # Edit employee
│   ├── Attendance.jsx     # Check in/out + history
│   ├── LeaveRequests.jsx  # Leave management
│   └── Analytics.jsx      # AI analytics (3 tabs)
├── services/
│   └── api.js             # All Axios API calls
├── App.jsx                # Router + layout
├── main.jsx               # Entry point
└── index.css              # TailwindCSS + glass effects
```

---

## 🎨 Design System

### Glass Effect
```css
.glass { backdrop-filter: blur(20px); background: rgba(255,255,255,0.04); }
```

### Gradient Text
```jsx
<h1 className="gradient-text">Hello</h1>
```

### Primary Button
```jsx
<button className="btn-primary">Click me</button>
```

### Status Badges
```jsx
<span className="badge-success">Active</span>
<span className="badge-warning">Pending</span>
<span className="badge-danger">Error</span>
<span className="badge-info">Info</span>
```

---

## 🔐 Authentication

- Login via `POST /auth/login` → saves JWT in `localStorage`
- All API calls automatically attach `Authorization: Bearer <token>`
- Unauthorized responses (401) redirect to `/login`

---

## 📡 API Reference

All API calls live in `src/services/api.js`:

```js
// Auth
authAPI.login({ email, password })
authAPI.signup({ name, email, password, role })

// Employees
employeeAPI.getAll()
employeeAPI.create(data)
employeeAPI.update(id, data)
employeeAPI.delete(id)

// Attendance
attendanceAPI.checkIn()
attendanceAPI.checkOut()
attendanceAPI.getHistory({ startDate, endDate })

// Leave
leaveAPI.submit(data)
leaveAPI.getAll()
leaveAPI.update(id, data)

// AI Analytics
analyticsAPI.predictDepartment(data)
analyticsAPI.predictPerformance(data)
analyticsAPI.getAttendanceStats()
analyticsAPI.getHrAlerts()
```

---

## 🛠 Tech Stack

- **React 18** + **Vite**
- **React Router v6**
- **Axios** — HTTP client
- **TailwindCSS** — Utility-first styling
- **Recharts** — Charts (Area, Bar, Radar, Pie)

---

## ⚙️ CORS Setup

If you get CORS errors, add this to your Spring Boot config:

```java
@CrossOrigin(origins = "http://localhost:5173")
```

Or configure a global CORS policy in your Spring Security config.

---

Built with 💜 using React, TailwindCSS, and glassmorphism design
