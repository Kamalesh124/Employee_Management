// pages/Attendance.jsx
// Employee check-in/check-out and attendance history

import { useState, useEffect } from 'react';
import { attendanceAPI } from '../services/api';

// Format minutes as "Xh Ym"
const formatDuration = (mins) => {
  if (!mins) return '—';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

// Status badge component
const StatusBadge = ({ status }) => {
  const cls = status === 'COMPLETED' ? 'badge-success' : 'badge-warning';
  return <span className={cls}>{status}</span>;
};

const Attendance = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [message, setMessage] = useState(null); // { type: 'success'|'error', text: '' }

  // Date filters (default to current month)
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const todayStr = today.toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(todayStr);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await attendanceAPI.getHistory({ startDate, endDate });
      setHistory(res.data || []);
    } catch (err) {
      console.error('Failed to fetch attendance history:', err);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  // Handle check-in
  const handleCheckIn = async () => {
    setActionLoading('checkin');
    try {
      const res = await attendanceAPI.checkIn();
      showMessage('success', res.data.message || '✅ Checked in successfully!');
      fetchHistory();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Check-in failed. You may already be checked in.');
    } finally {
      setActionLoading('');
    }
  };

  // Handle check-out
  const handleCheckOut = async () => {
    setActionLoading('checkout');
    try {
      const res = await attendanceAPI.checkOut();
      showMessage('success', res.data.message || '👋 Checked out successfully!');
      fetchHistory();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Check-out failed. Please check in first.');
    } finally {
      setActionLoading('');
    }
  };

  return (
    <div className="p-6 space-y-5 animate-fade-in">

      {/* Toast message */}
      {message && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl text-sm font-medium shadow-2xl animate-slide-up ${
          message.type === 'success'
            ? 'bg-green-500/20 border border-green-500/30 text-green-300'
            : 'bg-red-500/20 border border-red-500/30 text-red-300'
        }`}>
          {message.text}
        </div>
      )}

      {/* Check-in/out action cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {/* Check In */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center shadow-lg text-lg">
              🟢
            </div>
            <div>
              <h3 className="font-display font-bold text-white">Check In</h3>
              <p className="text-white/35 text-xs">Mark your arrival</p>
            </div>
          </div>
          <p className="text-white/30 text-sm mb-5">
            Standard check-in time: <span className="text-white/60 font-medium">9:00 AM</span>
          </p>
          <button
            onClick={handleCheckIn}
            disabled={!!actionLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-500 text-white font-semibold text-sm hover:scale-[1.02] active:scale-100 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg hover:shadow-green-500/25"
          >
            {actionLoading === 'checkin' ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Checking in...</>
            ) : (
              <><span>→</span> Check In Now</>
            )}
          </button>
        </div>

        {/* Check Out */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg text-lg">
              🔵
            </div>
            <div>
              <h3 className="font-display font-bold text-white">Check Out</h3>
              <p className="text-white/35 text-xs">Mark your departure</p>
            </div>
          </div>
          <p className="text-white/30 text-sm mb-5">
            Standard check-out time: <span className="text-white/60 font-medium">5:30 PM</span>
          </p>
          <button
            onClick={handleCheckOut}
            disabled={!!actionLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 text-white font-semibold text-sm hover:scale-[1.02] active:scale-100 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg hover:shadow-blue-500/25"
          >
            {actionLoading === 'checkout' ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Checking out...</>
            ) : (
              <><span>←</span> Check Out Now</>
            )}
          </button>
        </div>
      </div>

      {/* History section */}
      <div className="glass rounded-2xl p-6">

        {/* Filter row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display font-bold text-white">Attendance History</h3>
            <p className="text-white/30 text-xs mt-0.5">Your time records</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="glass-input py-1.5 px-3 text-xs rounded-lg w-36"
            />
            <span className="text-white/30 text-xs">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="glass-input py-1.5 px-3 text-xs rounded-lg w-36"
            />
            <button onClick={fetchHistory} className="btn-primary py-1.5 px-4 text-xs">
              Filter
            </button>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="py-8 text-center text-white/30 animate-pulse">Loading history...</div>
        ) : history.length === 0 ? (
          <div className="py-8 text-center text-white/30">No attendance records for this period</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full glass-table">
              <thead>
                <tr>
                  <th className="text-left">Date</th>
                  <th className="text-left">Check In</th>
                  <th className="text-left">Check Out</th>
                  <th className="text-left">Work Duration</th>
                  <th className="text-left">Overtime</th>
                  <th className="text-left">Late By</th>
                  <th className="text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((record) => (
                  <tr key={record.attendanceId}>
                    <td className="font-medium text-white">{record.date}</td>
                    <td>{record.checkIn || '—'}</td>
                    <td>{record.checkOut || '—'}</td>
                    <td>{record.workDuration || '—'}</td>
                    <td>
                      {record.overtime && record.overtime !== '0m' && record.overtime !== '00:00' ? (
                        <span className="text-green-400">{record.overtime}</span>
                      ) : '—'}
                    </td>
                    <td>
                      {record.lateBy && record.lateBy !== '0m' && record.lateBy !== '00:00' ? (
                        <span className="text-red-400">{record.lateBy}</span>
                      ) : <span className="text-green-400/60">On time</span>}
                    </td>
                    <td><StatusBadge status={record.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;
