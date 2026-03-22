// pages/EditEmployee.jsx
// Edit existing employee details

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm';
import { employeeAPI } from '../services/api';

const EditEmployee = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Ratings state
  const [suggested, setSuggested] = useState(null);
  const [attendanceRate, setAttendanceRate] = useState('');
  const [performanceRating, setPerformanceRating] = useState('');
  const [ratingSaving, setRatingSaving] = useState(false);
  const [ratingMsg, setRatingMsg] = useState(null);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await employeeAPI.getById(id);
        setEmployee(res.data);
        setAttendanceRate(res.data.attendanceRate ?? '');
        setPerformanceRating(res.data.performanceRating ?? '');
      } catch (err) {
        alert('Failed to load employee data');
        navigate('/employees');
      } finally {
        setFetching(false);
      }
    };
    fetchEmployee();
    fetchSuggested();
  }, [id]);

  const fetchSuggested = async () => {
    try {
      const res = await employeeAPI.getSuggestedAttendance(id);
      setSuggested(res.data);
    } catch {
      // non-critical, ignore
    }
  };

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await employeeAPI.update(id, formData);
      navigate('/employees');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update employee.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRatings = async () => {
    setRatingSaving(true);
    setRatingMsg(null);
    try {
      await employeeAPI.updatePerformance(
        id,
        performanceRating !== '' ? parseFloat(performanceRating) : undefined,
        attendanceRate  !== '' ? parseFloat(attendanceRate)  : undefined,
      );
      setRatingMsg({ type: 'success', text: 'Ratings saved successfully' });
      // refresh suggested after saving
      fetchSuggested();
    } catch (err) {
      setRatingMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save ratings' });
    } finally {
      setRatingSaving(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="flex items-center gap-3 text-white/40">
          <div className="w-5 h-5 border-2 border-white/20 border-t-violet-400 rounded-full animate-spin" />
          <span>Loading employee data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 animate-fade-in">
      <div className="max-w-xl mx-auto space-y-6">

        {/* Back button */}
        <button
          onClick={() => navigate('/employees')}
          className="flex items-center gap-2 text-white/40 hover:text-white/80 text-sm transition-colors group"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 group-hover:-translate-x-1 transition-transform">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back to Employees
        </button>

        {/* Employee details card */}
        <div className="glass rounded-2xl p-8">
          <div className="mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mb-4 shadow-lg">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-5 h-5">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </div>
            <h2 className="font-display font-bold text-white text-2xl">Edit Employee</h2>
            <p className="text-white/35 text-sm mt-1">Update the details for <span className="text-violet-400">{employee?.name}</span></p>
          </div>
          <EmployeeForm initialData={employee} onSubmit={handleSubmit} loading={loading} submitLabel="Save Changes" />
        </div>

        {/* ── Ratings Panel ── */}
        <div className="glass rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="font-display font-bold text-white text-lg">Performance & Attendance Ratings</h3>
            <p className="text-white/30 text-xs mt-0.5">Attendance rate is suggested from check-in records. Performance rating is manual.</p>
          </div>

          {/* Suggested attendance banner */}
          {suggested && (
            <div className="glass-light rounded-xl p-4 border border-blue-500/20">
              <p className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">AI Suggested Attendance Rate</p>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-white text-2xl font-bold">{suggested.suggestedRate}%</p>
                  <p className="text-white/30 text-xs mt-0.5">
                    {suggested.attendedDays} attended / {suggested.totalWorkingDays} working days (Jan 1 – today)
                  </p>
                </div>
                <button
                  onClick={() => setAttendanceRate(suggested.suggestedRate)}
                  className="glass py-2 px-4 rounded-xl text-blue-400 text-xs font-semibold hover:bg-blue-500/10 transition-all border border-blue-500/20"
                >
                  Use this →
                </button>
              </div>
              {/* Progress bar */}
              <div className="mt-3 bg-white/10 rounded-full h-1.5">
                <div
                  className="h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all"
                  style={{ width: `${Math.min(suggested.suggestedRate, 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Attendance rate input */}
          <div>
            <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">
              Attendance Rate (%) — HR assigned
            </label>
            <input
              type="number"
              min="0" max="100" step="0.01"
              value={attendanceRate}
              onChange={e => setAttendanceRate(e.target.value)}
              placeholder="e.g. 92.5"
              className="glass-input w-full"
            />
          </div>

          {/* Performance rating input */}
          <div>
            <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">
              Performance Rating (0 – 5) — Manual
            </label>
            <input
              type="number"
              min="0" max="5" step="0.1"
              value={performanceRating}
              onChange={e => setPerformanceRating(e.target.value)}
              placeholder="e.g. 4.2"
              className="glass-input w-full"
            />
            {/* Star visual hint */}
            {performanceRating !== '' && (
              <div className="flex gap-1 mt-2">
                {[1,2,3,4,5].map(s => (
                  <span key={s} className={`text-lg ${parseFloat(performanceRating) >= s ? 'text-amber-400' : 'text-white/10'}`}>★</span>
                ))}
                <span className="text-white/30 text-xs ml-1 self-center">{parseFloat(performanceRating).toFixed(1)} / 5</span>
              </div>
            )}
          </div>

          {/* Save button */}
          <button
            onClick={handleSaveRatings}
            disabled={ratingSaving}
            className="btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {ratingSaving
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</>
              : '💾 Save Ratings'}
          </button>

          {ratingMsg && (
            <p className={`text-xs text-center font-medium ${ratingMsg.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
              {ratingMsg.text}
            </p>
          )}
        </div>

      </div>
    </div>
  );
};

export default EditEmployee;
