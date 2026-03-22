// pages/Analytics.jsx
// AI-powered analytics: department analysis, performance prediction, attendance anomalies

import { useState, useEffect } from 'react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { analyticsAPI } from '../services/api';

// Tabs
const TABS = ['Department', 'Performance', 'Attendance'];

// Reusable field component
const Field = ({ label, children }) => (
  <div>
    <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">{label}</label>
    {children}
  </div>
);

// Reusable number input with label
const NumInput = ({ label, name, value, onChange, min = 0, max = 100, step = 0.1 }) => (
  <Field label={label}>
    <input
      type="number"
      name={name}
      value={value}
      onChange={onChange}
      min={min}
      max={max}
      step={step}
      className="glass-input text-sm"
    />
  </Field>
);

// ========================
// Department Analysis Tab
// ========================
const DepartmentTab = () => {
  const [form, setForm] = useState({
    avg_attendance_rate: 90,
    avg_late_checkins: 2,
    avg_leave_days: 1,
    task_completion_rate: 85,
    avg_performance_rating: 4.0,
    avg_work_hours: 8,
    task_overload_index: 1.0,
    engagement_score: 80,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: parseFloat(e.target.value) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await analyticsAPI.predictDepartment(form);
      setResult(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Prediction failed. Make sure the AI service is running on port 8081.');
    } finally {
      setLoading(false);
    }
  };

  // Radar chart data from form values
  const radarData = [
    { subject: 'Attendance', value: form.avg_attendance_rate },
    { subject: 'Task Rate', value: form.task_completion_rate },
    { subject: 'Rating', value: (form.avg_performance_rating / 5) * 100 },
    { subject: 'Engagement', value: form.engagement_score },
    { subject: 'Work Hours', value: (form.avg_work_hours / 12) * 100 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

      {/* Input Form */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-display font-bold text-white mb-1">Department Parameters</h3>
        <p className="text-white/30 text-xs mb-5">Input department metrics for AI analysis</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <NumInput label="Attendance Rate (%)" name="avg_attendance_rate" value={form.avg_attendance_rate} onChange={handleChange} max={100} />
            <NumInput label="Late Check-ins" name="avg_late_checkins" value={form.avg_late_checkins} onChange={handleChange} max={30} step={1} />
            <NumInput label="Leave Days" name="avg_leave_days" value={form.avg_leave_days} onChange={handleChange} max={30} step={0.5} />
            <NumInput label="Task Completion (%)" name="task_completion_rate" value={form.task_completion_rate} onChange={handleChange} max={100} />
            <NumInput label="Performance Rating" name="avg_performance_rating" value={form.avg_performance_rating} onChange={handleChange} max={5} step={0.1} />
            <NumInput label="Work Hours/Day" name="avg_work_hours" value={form.avg_work_hours} onChange={handleChange} max={16} step={0.5} />
            <NumInput label="Overload Index" name="task_overload_index" value={form.task_overload_index} onChange={handleChange} max={3} step={0.1} />
            <NumInput label="Engagement Score" name="engagement_score" value={form.engagement_score} onChange={handleChange} max={100} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50">
            {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Analyzing...</> : '🧠 Run AI Analysis'}
          </button>
        </form>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {/* Radar chart */}
        <div className="glass rounded-2xl p-6">
          <h3 className="font-display font-bold text-white mb-4">Department Metrics Radar</h3>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.05)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
              <Radar dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Result card */}
        {result && (
          <div className="glass rounded-2xl p-6 animate-slide-up border border-violet-500/20">
            <h3 className="font-display font-bold text-white mb-4 flex items-center gap-2">
              <span>🎯</span> AI Prediction Result
            </h3>
            <div className="space-y-3">
              {result.productivity_score !== undefined && (
                <div className="flex items-center justify-between">
                  <span className="text-white/50 text-sm">Productivity Score</span>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full"
                        style={{ width: `${result.productivity_score}%` }} />
                    </div>
                    <span className="text-white font-bold">{result.productivity_score?.toFixed(1)}</span>
                  </div>
                </div>
              )}
              {result.performance_category && (
                <div className="flex items-center justify-between">
                  <span className="text-white/50 text-sm">Category</span>
                  <span className={
                    result.performance_category?.includes('High') ? 'badge-success' :
                    result.performance_category?.includes('Stable') ? 'badge-info' : 'badge-warning'
                  }>{result.performance_category}</span>
                </div>
              )}
              {result.workload_status && (
                <div className="flex items-center justify-between">
                  <span className="text-white/50 text-sm">Workload</span>
                  <span className="badge-info">{result.workload_status}</span>
                </div>
              )}
              {result.insights && (
                <div className="mt-3 pt-3 border-t border-white/5">
                  <p className="text-white/30 text-xs mb-1">AI Insights</p>
                  <p className="text-white/60 text-sm">{result.insights}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ========================
// Performance Prediction Tab
// ========================
const PerformanceTab = () => {
  const [form, setForm] = useState({
    Department: 'Engineering',
    Gender: 'Male',
    Age: 28,
    Job_Title: 'Software Developer',
    Years_At_Company: 3,
    Education_Level: "Bachelor's",
    Monthly_Salary: 75000,
    Work_Hours_Per_Week: 40,
    Projects_Handled: 5,
    Overtime_Hours: 8,
    Sick_Days: 2,
    Remote_Work_Frequency: 3,
    Team_Size: 6,
    Training_Hours: 20,
    Promotions: 1,
    Employee_Satisfaction_Score: 4.2,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const val = isNaN(e.target.value) || e.target.value === '' ? e.target.value : parseFloat(e.target.value);
    setForm({ ...form, [e.target.name]: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await analyticsAPI.predictPerformance(form);
      setResult(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Prediction failed. Make sure the AI service is running on port 8082.');
    } finally {
      setLoading(false);
    }
  };

  const barData = result ? [
    { name: 'Confidence', value: (result.confidence || 0) * 100 },
  ] : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="glass rounded-2xl p-6">
        <h3 className="font-display font-bold text-white mb-1">Employee Parameters</h3>
        <p className="text-white/30 text-xs mb-5">Input employee data for performance prediction</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Department">
              <input type="text" name="Department" value={form.Department} onChange={handleChange} className="glass-input text-sm" />
            </Field>
            <Field label="Job Title">
              <input type="text" name="Job_Title" value={form.Job_Title} onChange={handleChange} className="glass-input text-sm" />
            </Field>
            <Field label="Gender">
              <select name="Gender" value={form.Gender} onChange={handleChange} className="glass-input text-sm">
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </Field>
            <Field label="Education Level">
              <select name="Education_Level" value={form.Education_Level} onChange={handleChange} className="glass-input text-sm">
                <option value="High School">High School</option>
                <option value="Bachelor's">Bachelor's</option>
                <option value="Master's">Master's</option>
                <option value="PhD">PhD</option>
              </select>
            </Field>
            <NumInput label="Age" name="Age" value={form.Age} onChange={handleChange} min={18} max={70} step={1} />
            <NumInput label="Years at Company" name="Years_At_Company" value={form.Years_At_Company} onChange={handleChange} min={0} max={40} step={1} />
            <NumInput label="Monthly Salary" name="Monthly_Salary" value={form.Monthly_Salary} onChange={handleChange} min={0} max={500000} step={1000} />
            <NumInput label="Work Hours/Week" name="Work_Hours_Per_Week" value={form.Work_Hours_Per_Week} onChange={handleChange} min={20} max={80} step={1} />
            <NumInput label="Projects Handled" name="Projects_Handled" value={form.Projects_Handled} onChange={handleChange} min={0} max={50} step={1} />
            <NumInput label="Overtime Hours" name="Overtime_Hours" value={form.Overtime_Hours} onChange={handleChange} min={0} max={100} step={1} />
            <NumInput label="Training Hours" name="Training_Hours" value={form.Training_Hours} onChange={handleChange} min={0} max={200} step={1} />
            <NumInput label="Satisfaction Score" name="Employee_Satisfaction_Score" value={form.Employee_Satisfaction_Score} onChange={handleChange} min={1} max={5} step={0.1} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50">
            {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Predicting...</> : '🔮 Predict Performance'}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {result ? (
          <div className="glass rounded-2xl p-6 animate-slide-up border border-violet-500/20">
            <h3 className="font-display font-bold text-white mb-5 flex items-center gap-2">
              <span>🏆</span> Prediction Result
            </h3>
            <div className="text-center mb-6">
              <div className={`inline-block px-6 py-3 rounded-2xl text-2xl font-display font-black mb-2 ${
                result.performance_level?.toLowerCase().includes('high') ? 'bg-green-500/15 text-green-400 border border-green-500/20' :
                result.performance_level?.toLowerCase().includes('low') ? 'bg-red-500/15 text-red-400 border border-red-500/20' :
                'bg-blue-500/15 text-blue-400 border border-blue-500/20'
              }`}>
                {result.performance_level || result.predicted_performance || 'N/A'}
              </div>
              {result.confidence && (
                <div>
                  <p className="text-white/40 text-sm mb-2">Confidence Scores:</p>
                  <div className="space-y-1">
                    {typeof result.confidence === 'object' ? (
                      Object.entries(result.confidence).map(([label, score]) => (
                        <div key={label} className="flex justify-between items-center text-sm">
                          <span className="text-white/50">{label}</span>
                          <span className="text-white/70 font-semibold">{(score * 100).toFixed(1)}%</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-white/70 font-semibold">{(result.confidence * 100).toFixed(1)}%</p>
                    )}
                  </div>
                </div>
              )}
            </div>
            {result.contributing_factors && (
              <div>
                <p className="text-white/30 text-xs mb-3 font-semibold uppercase tracking-wider">Key Factors</p>
                <div className="space-y-2">
                  {Object.entries(result.contributing_factors).slice(0, 5).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm">
                      <span className="text-white/40">{k.replace(/_/g, ' ')}</span>
                      <span className="text-white/70 font-medium">{typeof v === 'number' ? v.toFixed(2) : v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="glass rounded-2xl p-8 text-center">
            <div className="text-5xl mb-3">🔮</div>
            <p className="text-white/40 font-medium">Fill in the form and run prediction</p>
            <p className="text-white/20 text-sm mt-1">AI will analyze employee performance</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ========================
// Attendance Analytics Tab
// ========================
const AttendanceTab = () => {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [manualLoading, setManualLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(30); // seconds
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [statsRes, alertsRes] = await Promise.all([
        analyticsAPI.getAttendanceStats(),
        analyticsAPI.getHrAlerts(),
      ]);
      setStats(statsRes.data);
      setAlerts(alertsRes.data?.employees || []);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkAnomalies = async () => {
    setManualLoading(true);
    try {
      const res = await analyticsAPI.checkAttendanceAnomalies(dateRange);
      setAnomalies(res.data || []);
    } catch (err) {
      console.error('Failed to check anomalies:', err);
    } finally {
      setManualLoading(false);
    }
  };

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchStats();
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);

  const barData = stats ? Object.entries(stats).slice(0, 6).map(([k, v]) => ({
    name: k.replace(/_/g, ' '),
    value: typeof v === 'number' ? v : 0,
  })) : [];

  return (
    <div className="space-y-5">
      {/* Quick Stats Button + Auto-Refresh Toggle */}
      <div className="glass rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={fetchStats} disabled={loading} className="btn-primary py-2 px-5 text-sm flex items-center gap-2 disabled:opacity-50">
            {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Loading...</> : '📡 Fetch Live Stats'}
          </button>
          
          <div className="flex items-center gap-2 pl-4 border-l border-white/10">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <span className="text-white/50 text-sm">Auto-refresh</span>
            </label>
            {autoRefresh && (
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
                className="glass-input text-xs py-1 px-2"
              >
                <option value={10}>10s</option>
                <option value={30}>30s</option>
                <option value={60}>1m</option>
                <option value={300}>5m</option>
              </select>
            )}
          </div>
        </div>
        
        {autoRefresh && (
          <div className="flex items-center gap-2 text-green-400 text-xs">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Live
          </div>
        )}
      </div>

      {/* Statistics */}
      {stats && (
        <div className="glass rounded-2xl p-6 animate-slide-up">
          <h3 className="font-display font-bold text-white mb-5">Attendance Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-5">
            <div className="glass-light rounded-xl p-4 text-center">
              <p className="text-white/40 text-xs mb-1">Total Records</p>
              <p className="text-white font-bold text-2xl">{stats.total_records || 0}</p>
            </div>
            <div className="glass-light rounded-xl p-4 text-center">
              <p className="text-white/40 text-xs mb-1">Anomalies</p>
              <p className="text-red-400 font-bold text-2xl">{stats.anomalous_records || 0}</p>
            </div>
            <div className="glass-light rounded-xl p-4 text-center">
              <p className="text-white/40 text-xs mb-1">Anomaly Rate</p>
              <p className="text-yellow-400 font-bold text-2xl">{stats.anomaly_rate?.toFixed(1) || 0}%</p>
            </div>
            <div className="glass-light rounded-xl p-4 text-center">
              <p className="text-white/40 text-xs mb-1">Normal Records</p>
              <p className="text-green-400 font-bold text-2xl">{stats.normal_records || 0}</p>
            </div>
            <div className="glass-light rounded-xl p-4 text-center">
              <p className="text-white/40 text-xs mb-1">Total Employees</p>
              <p className="text-blue-400 font-bold text-2xl">{stats.total_employees || 0}</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ background: 'rgba(15,15,30,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                labelStyle={{ color: 'rgba(255,255,255,0.6)' }}
                itemStyle={{ color: '#8b5cf6' }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {barData.map((_, i) => (
                  <Cell key={i} fill={`hsl(${260 + i * 20}, 70%, 60%)`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* HR Alerts */}
      {alerts.length > 0 && (
        <div className="glass rounded-2xl p-6 animate-slide-up">
          <h3 className="font-display font-bold text-white mb-4 flex items-center gap-2">
            <span className="text-yellow-400">⚠️</span> HR Alerts ({alerts.length})
          </h3>
          <div className="space-y-2">
            {alerts.map((alert, i) => (
              <div key={i} className="glass-light rounded-xl p-3 flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm font-medium">{alert.emp_name}</p>
                  <p className="text-white/30 text-xs">Anomalies detected</p>
                </div>
                <span className="badge-warning">{alert.anomaly_count} anomalies</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Manual Anomaly Check */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-display font-bold text-white mb-4">Manual Anomaly Check</h3>
        <p className="text-white/30 text-xs mb-4">Select a date range to manually check for attendance anomalies</p>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-white/50 text-xs font-semibold mb-2">Start Date</label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className="glass-input w-full text-sm"
            />
          </div>
          <div>
            <label className="block text-white/50 text-xs font-semibold mb-2">End Date</label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className="glass-input w-full text-sm"
            />
          </div>
        </div>
        <button
          onClick={checkAnomalies}
          disabled={manualLoading}
          className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
        >
          {manualLoading ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Checking...</>
          ) : (
            <>🔍 Check Anomalies</>
          )}
        </button>
      </div>

      {/* Anomaly Results */}
      {anomalies.length > 0 && (
        <div className="glass rounded-2xl p-6 animate-slide-up">
          <h3 className="font-display font-bold text-white mb-4">Anomalies Found ({anomalies.length})</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {anomalies.map((anomaly, i) => (
              <div key={i} className={`glass-light rounded-xl p-3 flex items-center justify-between ${
                anomaly.status === 'ANOMALY' ? 'border border-red-500/20' : 'border border-green-500/20'
              }`}>
                <div>
                  <p className="text-white/70 text-sm font-medium">{anomaly.employee}</p>
                  <p className="text-white/30 text-xs">{anomaly.date || 'N/A'}</p>
                </div>
                <div className="text-right">
                  <span className={anomaly.status === 'ANOMALY' ? 'badge-danger' : 'badge-success'}>
                    {anomaly.status}
                  </span>
                  <p className="text-white/40 text-xs mt-1">Risk: {(anomaly.riskScore * 100).toFixed(1)}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!stats && !loading && (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="text-5xl mb-3">📡</div>
          <p className="text-white/40 font-medium">No data loaded yet</p>
          <p className="text-white/20 text-sm mt-1">Click "Fetch Live Stats" to load real-time AI data or use Manual Anomaly Check</p>
        </div>
      )}
    </div>
  );
};

// ========================
// Main Analytics Component
// ========================
const Analytics = () => {
  const [activeTab, setActiveTab] = useState('Department');

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      {/* Tab switcher */}
      <div className="glass rounded-2xl p-1.5 flex gap-1 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === tab
                ? 'bg-gradient-to-r from-violet-600 to-blue-500 text-white shadow-lg'
                : 'text-white/40 hover:text-white/70'
            }`}
          >
            {tab === 'Department' ? '🏢 ' : tab === 'Performance' ? '🏆 ' : '📡 '}
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="animate-fade-in" key={activeTab}>
        {activeTab === 'Department' && <DepartmentTab />}
        {activeTab === 'Performance' && <PerformanceTab />}
        {activeTab === 'Attendance' && <AttendanceTab />}
      </div>
    </div>
  );
};

export default Analytics;
