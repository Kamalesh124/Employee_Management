// pages/HRLeaveManagement.jsx
// HR-specific leave management - view and approve/reject all leave requests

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

const HRLeaveManagement = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, APPROVED, REJECTED
  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [approvalForm, setApprovalForm] = useState({
    approved: true,
    comments: ''
  });

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const res = await leaveAPI.getAll();
      setLeaves(res.data || []);
    } catch (err) {
      console.error('Failed to fetch leave requests:', err);
      showMessage('error', 'Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3500);
  };

  const handleApproval = async () => {
    if (!selectedLeave) return;
    
    setProcessingId(selectedLeave.id);
    try {
      await leaveAPI.approveReject(selectedLeave.id, approvalForm);
      showMessage('success', `Leave request ${approvalForm.approved ? 'approved' : 'rejected'} successfully!`);
      setSelectedLeave(null);
      setApprovalForm({ approved: true, comments: '' });
      fetchLeaves();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Failed to process leave request');
    } finally {
      setProcessingId(null);
    }
  };

  const openApprovalModal = (leave, approved) => {
    setSelectedLeave(leave);
    setApprovalForm({ approved, comments: '' });
  };

  // Filter leaves based on selected filter
  const filteredLeaves = leaves.filter(leave => {
    if (filter === 'ALL') return true;
    return leave.status === filter;
  });

  // Calculate days between dates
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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-white text-2xl">Leave Management</h1>
          <p className="text-white/40 text-sm mt-1">Review and manage employee leave requests</p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-2">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === status
                  ? 'bg-violet-600 text-white'
                  : 'glass-light text-white/60 hover:text-white'
              }`}
            >
              {status}
              {status !== 'ALL' && (
                <span className="ml-1 opacity-60">
                  ({leaves.filter(l => l.status === status).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <span className="text-blue-400 text-sm">📋</span>
            </div>
            <div>
              <p className="text-white font-semibold">{leaves.length}</p>
              <p className="text-white/40 text-xs">Total Requests</p>
            </div>
          </div>
        </div>

        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center">
              <span className="text-yellow-400 text-sm">⏳</span>
            </div>
            <div>
              <p className="text-white font-semibold">{leaves.filter(l => l.status === 'PENDING').length}</p>
              <p className="text-white/40 text-xs">Pending</p>
            </div>
          </div>
        </div>

        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
              <span className="text-green-400 text-sm">✅</span>
            </div>
            <div>
              <p className="text-white font-semibold">{leaves.filter(l => l.status === 'APPROVED').length}</p>
              <p className="text-white/40 text-xs">Approved</p>
            </div>
          </div>
        </div>

        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
              <span className="text-red-400 text-sm">❌</span>
            </div>
            <div>
              <p className="text-white font-semibold">{leaves.filter(l => l.status === 'REJECTED').length}</p>
              <p className="text-white/40 text-xs">Rejected</p>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Requests List */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-white text-lg">
            {filter === 'ALL' ? 'All Leave Requests' : `${filter} Requests`}
          </h3>
          <span className="text-white/40 text-sm">
            {filteredLeaves.length} request{filteredLeaves.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-white/30 animate-pulse">Loading requests...</div>
        ) : filteredLeaves.length === 0 ? (
          <div className="py-12 text-center">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-white/40 font-medium">No {filter.toLowerCase()} requests found</p>
            <p className="text-white/20 text-sm mt-1">Requests will appear here when submitted</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLeaves.map((leave) => (
              <div key={leave.id} className="glass-light rounded-xl p-4 hover:border-violet-500/20 transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    {/* Employee Avatar */}
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600/30 to-blue-500/30 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {leave.employeeName?.charAt(0)?.toUpperCase() || 'E'}
                    </div>

                    {/* Leave Details */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-white font-semibold text-sm">{leave.employeeName}</h4>
                        <span className={statusBadge(leave.status)}>{leave.status}</span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="text-white/30">Type:</span>
                          <span className="text-white/70 ml-1">{leave.leaveType}</span>
                        </div>
                        <div>
                          <span className="text-white/30">Duration:</span>
                          <span className="text-white/70 ml-1">
                            {calcDays(leave.startDate, leave.endDate)} day{calcDays(leave.startDate, leave.endDate) !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <div>
                          <span className="text-white/30">Dates:</span>
                          <span className="text-white/70 ml-1">{leave.startDate} → {leave.endDate}</span>
                        </div>
                      </div>

                      {leave.reason && (
                        <p className="text-white/40 text-xs mt-2 italic">"{leave.reason}"</p>
                      )}

                      {leave.approvedByName && (
                        <p className="text-white/30 text-xs mt-2">
                          Processed by: {leave.approvedByName} on {new Date(leave.approvedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {leave.status === 'PENDING' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => openApprovalModal(leave, true)}
                        disabled={processingId === leave.id}
                        className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => openApprovalModal(leave, false)}
                        disabled={processingId === leave.id}
                        className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approval Modal */}
      {selectedLeave && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="glass rounded-2xl p-6 w-full max-w-md glow-purple">
            <div className="text-center mb-4">
              <div className={`text-4xl mb-2 ${approvalForm.approved ? '✅' : '❌'}`}>
                {approvalForm.approved ? '✅' : '❌'}
              </div>
              <h3 className="font-display font-bold text-white text-xl">
                {approvalForm.approved ? 'Approve' : 'Reject'} Leave Request
              </h3>
              <p className="text-white/40 text-sm mt-1">
                {selectedLeave.employeeName} • {selectedLeave.leaveType} • {calcDays(selectedLeave.startDate, selectedLeave.endDate)} days
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">
                  Comments (Optional)
                </label>
                <textarea
                  value={approvalForm.comments}
                  onChange={(e) => setApprovalForm({ ...approvalForm, comments: e.target.value })}
                  className="glass-input resize-none"
                  rows={3}
                  placeholder={`Add a comment for ${approvalForm.approved ? 'approval' : 'rejection'}...`}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedLeave(null)}
                  className="flex-1 glass-light py-2.5 rounded-xl text-white/60 hover:text-white text-sm font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApproval}
                  disabled={processingId === selectedLeave.id}
                  className={`flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-50 ${
                    approvalForm.approved
                      ? 'bg-green-500/80 hover:bg-green-500'
                      : 'bg-red-500/80 hover:bg-red-500'
                  }`}
                >
                  {processingId === selectedLeave.id ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    `${approvalForm.approved ? 'Approve' : 'Reject'} Request`
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRLeaveManagement;