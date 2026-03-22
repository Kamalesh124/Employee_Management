// pages/AddEmployee.jsx
// Form page to create a new employee

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm';
import { authAPI } from '../services/api';

const AddEmployee = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');

      // Single call — signup creates both User + Employee, auto-assigned to this HR
      await authAPI.signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        department: formData.department,
        jobTitle: formData.jobTitle,
        assignedHrEmail: user.email ?? null,
      });

      setSuccess(true);
      setTimeout(() => navigate('/employees'), 1500);
    } catch (err) {
      alert(err.response?.data?.message || err.response?.data || 'Failed to create employee. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 animate-fade-in">
      <div className="max-w-xl mx-auto">

        {/* Back button */}
        <button
          onClick={() => navigate('/employees')}
          className="flex items-center gap-2 text-white/40 hover:text-white/80 text-sm mb-6 transition-colors group"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 group-hover:-translate-x-1 transition-transform">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back to Employees
        </button>

        {/* Card */}
        <div className="glass rounded-2xl p-8">

          {/* Header */}
          <div className="mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 flex items-center justify-center mb-4 shadow-lg">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-5 h-5">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <h2 className="font-display font-bold text-white text-2xl">Add New Employee</h2>
            <p className="text-white/35 text-sm mt-1">Fill in the details to create a new employee profile</p>
          </div>

          {/* Success message */}
          {success ? (
            <div className="text-center py-8 animate-fade-in">
              <div className="text-5xl mb-3">🎉</div>
              <p className="text-green-400 font-semibold">Employee created successfully!</p>
              <p className="text-white/30 text-sm mt-1">Redirecting to employees list...</p>
            </div>
          ) : (
            <EmployeeForm
              onSubmit={handleSubmit}
              loading={loading}
              submitLabel="Create Employee"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AddEmployee;
