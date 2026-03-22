// pages/HROnboarding.jsx
// HR Onboarding Portal - shows unassigned employees and allows HR to claim them

import { useState, useEffect } from 'react';
import { onboardingAPI } from '../services/api';

const HROnboarding = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(null); // id of employee being assigned
  const [feedback, setFeedback] = useState(null);   // { type: 'success'|'error', message }

  const fetchUnassigned = async () => {
    try {
      setLoading(true);
      const res = await onboardingAPI.getUnassigned();
      setEmployees(res.data);
    } catch (err) {
      setFeedback({ type: 'error', message: 'Failed to load unassigned employees.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnassigned();
  }, []);

  const handleAssign = async (employeeId, employeeName) => {
    setAssigning(employeeId);
    setFeedback(null);
    try {
      await onboardingAPI.assignEmployee(employeeId);
      setFeedback({ type: 'success', message: `${employeeName} has been assigned to you.` });
      // Remove from list immediately
      setEmployees((prev) => prev.filter((e) => e.id !== employeeId));
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Failed to assign employee.';
      setFeedback({ type: 'error', message: typeof msg === 'string' ? msg : 'Failed to assign employee.' });
    } finally {
      setAssigning(null);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">HR Onboarding Portal</h1>
        <p className="text-white/40 text-sm mt-1">Claim unassigned employees to manage them.</p>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium ${
            feedback.type === 'success'
              ? 'bg-green-500/10 text-green-400 border border-green-500/20'
              : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-white/40">Loading...</div>
        ) : employees.length === 0 ? (
          <div className="p-10 text-center text-white/40">No unassigned employees at the moment.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-white/30 text-left">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Department</th>
                <th className="px-5 py-3 font-medium">Job Title</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-3 text-white/80 font-medium">{emp.name}</td>
                  <td className="px-5 py-3 text-white/50">{emp.email}</td>
                  <td className="px-5 py-3 text-white/50">{emp.department || '—'}</td>
                  <td className="px-5 py-3 text-white/50">{emp.jobTitle || '—'}</td>
                  <td className="px-5 py-3">
                    <span className="px-2 py-0.5 rounded-full text-xs bg-green-500/10 text-green-400 border border-green-500/20">
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleAssign(emp.id, emp.name)}
                      disabled={assigning === emp.id}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-600/20 text-violet-300 border border-violet-500/20 hover:bg-violet-600/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {assigning === emp.id ? 'Assigning...' : 'Assign to Me'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default HROnboarding;
