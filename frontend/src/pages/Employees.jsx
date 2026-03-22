// pages/Employees.jsx
// Employee listing with search, add, edit, delete

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import EmployeeTable from '../components/EmployeeTable';
import { employeeAPI } from '../services/api';

const Employees = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null); // holds employee id

  // Fetch all employees on mount
  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await employeeAPI.getAll();
      // API might return paginated object or plain array
      setEmployees(res.data?.content || res.data || []);
    } catch (err) {
      console.error('Failed to fetch employees:', err);
    } finally {
      setLoading(false);
    }
  };

  // Delete employee after confirmation
  const handleDelete = async (id) => {
    try {
      await employeeAPI.delete(id);
      setEmployees((prev) => prev.filter((e) => e.id !== id));
      setConfirmDelete(null);
    } catch (err) {
      alert('Failed to delete employee. Please try again.');
    }
  };

  // Filter employees by search query
  const filtered = employees.filter((e) =>
    e.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.email?.toLowerCase().includes(search.toLowerCase()) ||
    e.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-5 animate-fade-in">

      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        {/* Search box */}
        <div className="relative w-full sm:w-80">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
            className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="glass-input pl-11 py-2.5"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, department..."
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Employee count badge */}
          <span className="glass px-3 py-1.5 rounded-xl text-white/40 text-xs font-medium">
            {filtered.length} employee{filtered.length !== 1 ? 's' : ''}
          </span>

          {/* Add employee button */}
          <button onClick={() => navigate('/employees/add')} className="btn-primary py-2.5 px-5 text-sm">
            + Add Employee
          </button>
        </div>
      </div>

      {/* Table */}
      <EmployeeTable
        employees={filtered}
        loading={loading}
        onDelete={(id) => setConfirmDelete(id)}
      />

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="glass rounded-2xl p-6 w-full max-w-sm glow-purple">
            <div className="text-4xl text-center mb-3">🗑️</div>
            <h3 className="font-display font-bold text-white text-xl text-center mb-2">Delete Employee?</h3>
            <p className="text-white/40 text-sm text-center mb-6">
              This action cannot be undone. The employee record will be permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 glass-light py-2.5 rounded-xl text-white/60 hover:text-white text-sm font-medium transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="flex-1 py-2.5 rounded-xl bg-red-500/80 hover:bg-red-500 text-white text-sm font-semibold transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
