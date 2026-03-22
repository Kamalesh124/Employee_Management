// pages/Dashboard.jsx
// Main dashboard with stat cards and AI model EDA charts

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardCard from '../components/DashboardCard';
import { dashboardAPI, leaveAPI } from '../services/api';

// Mock recent activity data — replaced by live data below

// EDA plots from AI models
const edaPlots = [
  {
    model: 'Attendance Anomaly AI',
    icon: '📡',
    color: 'from-rose-600 to-pink-500',
    plots: [
      { file: '/eda/att_anomaly_rate.png',    title: 'Employee Anomaly Rate',          desc: 'Anomaly % per employee — red = HR alert' },
      { file: '/eda/att_workhours_dist.png',  title: 'Work Hours Distribution',        desc: 'Normal vs anomalous work hour patterns' },
    ],
  },
  {
    model: 'Department Intelligence AI',
    icon: '🏢',
    color: 'from-violet-600 to-blue-500',
    plots: [
      { file: '/eda/dept_performance_dist.png',           title: 'Performance Distribution',         desc: 'Breakdown of department performance categories' },
      { file: '/eda/dept_attendance_vs_productivity.png', title: 'Attendance vs Productivity',       desc: 'Correlation between attendance rate and productivity score' },
    ],
  },
  {
    model: 'Employee Performance AI',
    icon: '🏆',
    color: 'from-amber-500 to-orange-500',
    plots: [
      { file: '/eda/perf_class_dist.png',         title: 'Performance Class Distribution', desc: 'Count of employees per performance tier' },
      { file: '/eda/perf_dept_satisfaction.png',   title: 'Satisfaction by Department',     desc: 'Avg satisfaction score across IT, Finance, Engineering, Sales & more' },
    ],
  },
];

// EDA image card
const EdaCard = ({ file, title, desc }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div
        className="glass-light rounded-xl overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform"
        onClick={() => setOpen(true)}
      >
        <img src={file} alt={title} className="w-full object-cover" loading="lazy" />
        <div className="p-3">
          <p className="text-white/80 text-xs font-semibold">{title}</p>
          <p className="text-white/30 text-xs mt-0.5">{desc}</p>
        </div>
      </div>

      {/* Lightbox */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setOpen(false)}
        >
          <div className="max-w-3xl w-full" onClick={e => e.stopPropagation()}>
            <img src={file} alt={title} className="w-full rounded-2xl shadow-2xl" />
            <p className="text-white/60 text-sm text-center mt-3">{title} — {desc}</p>
          </div>
        </div>
      )}
    </>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Stats state
  const [stats, setStats] = useState({
    totalEmployees: null,
    todayAttendance: null,
    pendingLeaves: null,
    activeAlerts: null,
    recentActivity: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user.role === 'HR') {
          const res = await dashboardAPI.getStats();
          setStats({
            totalEmployees: res.data.totalEmployees,
            todayAttendance: res.data.todayAttendance,
            pendingLeaves: res.data.pendingLeaves,
            activeAlerts: res.data.activeAlerts,
            recentActivity: res.data.recentActivity || [],
          });
        } else {
          // Employee: only pending leaves count
          const leaveRes = await leaveAPI.getMyRequests();
          const pending = (leaveRes.data || []).filter(l => l.status === 'PENDING').length;
          setStats({ totalEmployees: '—', todayAttendance: '—', pendingLeaves: pending, activeAlerts: '—', recentActivity: [] });
        }
      } catch (err) {
        console.error('Dashboard stats failed:', err);
        setStats({ totalEmployees: 0, todayAttendance: 0, pendingLeaves: 0, activeAlerts: 0, recentActivity: [] });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user.role]);

  return (
    <div className="p-6 space-y-6 animate-fade-in">

      {/* Welcome banner */}
      <div className="glass rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-violet-600/10 to-transparent pointer-events-none" />
        <div className="absolute top-4 right-6 text-6xl opacity-10 font-display font-black select-none">AI</div>
        <h3 className="font-display font-bold text-white text-xl mb-1">
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user.name?.split(' ')[0] || 'there'} 👋
        </h3>
        <p className="text-white/40 text-sm">
          Here's what's happening with your team today.
        </p>
        <div className="flex gap-3 mt-4">
          {user.role === 'HR' && (
            <button onClick={() => navigate('/employees/add')} className="btn-primary py-2 px-4 text-xs">
              + Add Employee
            </button>
          )}
          <button
            onClick={() => navigate('/analytics')}
            className="glass-light py-2 px-4 text-xs text-white/70 hover:text-white rounded-xl transition-all hover:scale-105 font-semibold"
          >
            View Analytics →
          </button>
        </div>
      </div>

      {/* Stat cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Employees"
          value={loading ? null : stats.totalEmployees}
          subtitle="Assigned to me"
          icon="👥"
          gradient="from-violet-600 to-purple-500"
        />
        <DashboardCard
          title="Today's Attendance"
          value={loading ? null : stats.todayAttendance}
          subtitle="Checked in today"
          icon="✅"
          gradient="from-blue-600 to-cyan-500"
        />
        <DashboardCard
          title="Pending Leaves"
          value={loading ? null : stats.pendingLeaves}
          subtitle="Awaiting approval"
          icon="📋"
          gradient="from-amber-500 to-orange-500"
        />
        <DashboardCard
          title="Absent Today"
          value={loading ? null : stats.activeAlerts}
          subtitle="No check-in recorded"
          icon="⚡"
          gradient="from-rose-500 to-pink-500"
        />
      </div>

      {/* AI Model EDA Insights */}
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <h3 className="font-display font-bold text-white text-lg">AI Model Insights</h3>
          <span className="badge-info text-xs">EDA</span>
        </div>

        {edaPlots.map((model) => (
          <div key={model.model} className="glass rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${model.color} flex items-center justify-center text-base`}>
                {model.icon}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{model.model}</p>
                <p className="text-white/30 text-xs">{model.plots.length} key visualizations</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {model.plots.map((plot) => (
                <EdaCard key={plot.file} {...plot} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-white">Recent Activity</h3>
          <button onClick={() => navigate('/attendance')} className="text-violet-400 text-xs hover:text-violet-300 transition-colors">
            View all →
          </button>
        </div>
        <div className="space-y-3">
          {stats.recentActivity.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-4">No recent activity.</p>
          ) : (
            stats.recentActivity.map((activity, i) => {
              const colorMap = { checkin: 'text-green-400', checkout: 'text-blue-400', leave: 'text-amber-400', anomaly: 'text-rose-400' };
              const color = colorMap[activity.type] || 'text-violet-400';
              return (
                <div key={i} className="flex items-center justify-between py-2 border-b border-white/4 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs">
                      {activity.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white/80 text-sm font-medium">{activity.name}</p>
                      <p className={`text-xs ${color}`}>{activity.action}</p>
                    </div>
                  </div>
                  <span className="text-white/25 text-xs">{activity.time}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;