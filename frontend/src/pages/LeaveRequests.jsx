// pages/LeaveRequests.jsx
// Submit and view leave requests

import { useState, useEffect } from 'react';
import { leaveAPI } from '../services/api';

const statusBadge = (status) => {
  const map = {
    PENDING: 'badge-warning',
    APPROVED: 'badge-success',
    REJECTED: 'badge-danger',
  };
  return map[status?.toUpperCase()] || 'badge-info';
};

const leaveTypes = ['SICK', 'CASUAL', 'ANNUAL', 'MATERNITY', 'PATERNITY', 'EMERGENCY'];

const LeaveRequests = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [form, setForm] = useState({
    leaveType: 'CASUAL',
    startDate: '',
    endDate: '',
    reason: '',
  });

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      // Use the correct endpoint for employee's own leave requests
      const res = await leaveAPI.getMyRequests();
      setLeaves(res.data || []);
    } catch (err) {
      console.error('Failed to fetch leave requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3500);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.startDate || !form.endDate) {
      showMessage('error', 'Please select start and end dates.');
      return;
    }
    setSubmitting(true);
    try {
      await leaveAPI.submit(form);
      showMessage('success', '✅ Leave request submitted successfully!');
      setForm({ leaveType: 'CASUAL', startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate number of days between dates
  const calcDays = (start, end) => {
    if (!start || !end) return 0;
    const diff = new Date(end) - new Date(start);
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
  };

  return (
    <div className="p-6 space-y-5 animate-fade-in">

      {/* Toast */}
      {message && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl text-sm font-medium shadow-2xl animate-slide-up ${
          message.type === 'success'
            ? 'bg-green-500/20 border border-green-500/30 text-green-300'
            : 'bg-red-500/20 border border-red-500/30 text-red-300'
        }`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Submit Form - left side */}
        <div className="glass rounded-2xl p-6 h-fit">
          <div className="mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 flex items-center justify-center mb-3 shadow-lg text-lg">
              📋
            </div>
            <h3 className="font-display font-bold text-white text-lg">Request Leave</h3>
            <p className="text-white/30 text-xs mt-1">Submit a new time-off request</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Leave Type */}
            <div>
              <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">
                Leave Type
              </label>
              <select
                name="leaveType"
                value={form.leaveType}
                onChange={handleChange}
                className="glass-input"
              >
                {leaveTypes.map((t) => (
                  <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()} Leave</option>
                ))}
              </select>
            </div>

            {/* Date range */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className="glass-input text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  className="glass-input text-sm"
                  required
                />
              </div>
            </div>

            {/* Days preview */}
            {form.startDate && form.endDate && (
              <div className="glass-light px-4 py-2.5 rounded-xl flex items-center justify-between">
                <span className="text-white/40 text-xs">Duration</span>
                <span className="text-violet-400 font-bold text-sm">
                  {calcDays(form.startDate, form.endDate)} day{calcDays(form.startDate, form.endDate) !== 1 ? 's' : ''}
                </span>
              </div>
            )}

            {/* Reason */}
            <div>
              <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">
                Reason
              </label>
              <textarea
                name="reason"
                value={form.reason}
                onChange={handleChange}
                className="glass-input resize-none"
                rows={3}
                placeholder="Brief reason for leave..."
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>
              ) : 'Submit Request'}
            </button>
          </form>
        </div>

        {/* Leave History - right side */}
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-bold text-white text-lg">My Leave Requests</h3>
              <p className="text-white/30 text-xs mt-1">{leaves.length} total request{leaves.length !== 1 ? 's' : ''}</p>
            </div>
          </div>

          {loading ? (
            <div className="py-8 text-center text-white/30 animate-pulse">Loading requests...</div>
          ) : leaves.length === 0 ? (
            <div className="py-12 text-center">
              <div className="text-4xl mb-3">🏖️</div>
              <p className="text-white/40 font-medium">No leave requests yet</p>
              <p className="text-white/20 text-sm mt-1">Your requests will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {leaves.map((leave) => (
                <div key={leave.id} className="glass-light rounded-xl p-4 hover:border-violet-500/20 transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* Icon */}
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600/30 to-blue-500/30 flex items-center justify-center text-base flex-shrink-0">
                        {leave.leaveType === 'SICK' ? '🤒' :
                          leave.leaveType === 'CASUAL' ? '🌴' :
                          leave.leaveType === 'ANNUAL' ? '📅' : '📋'}
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm">
                          {leave.leaveType?.charAt(0) + leave.leaveType?.slice(1).toLowerCase()} Leave
                        </p>
                        <p className="text-white/35 text-xs mt-0.5">
                          {leave.startDate} → {leave.endDate}
                        </p>
                        {leave.reason && (
                          <p className="text-white/25 text-xs mt-1 italic">"{leave.reason}"</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <span className={statusBadge(leave.status)}>{leave.status}</span>
                      <span className="text-white/20 text-xs">
                        {calcDays(leave.startDate, leave.endDate)} days
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaveRequests;
