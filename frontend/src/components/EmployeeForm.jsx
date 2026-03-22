// components/EmployeeForm.jsx
// Reusable form for adding/editing employees

import { useState } from 'react';

// Styled label + input wrapper
const Field = ({ label, children }) => (
  <div>
    <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">
      {label}
    </label>
    {children}
  </div>
);

const EmployeeForm = ({ initialData = {}, onSubmit, loading, submitLabel = 'Save' }) => {
  // Form state - initialized with existing data (for edit) or empty (for add)
  const [form, setForm] = useState({
    name: initialData.name || '',
    email: initialData.email || '',
    department: initialData.department || '',
    jobTitle: initialData.jobTitle || '',
    role: initialData.role || 'EMPLOYEE',
    password: initialData.password || '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Send all form fields - backend will handle what it needs
    const submitData = {
      name: form.name,
      email: form.email,
      department: form.department,
      jobTitle: form.jobTitle,
      role: form.role,
      password: form.password,
    };
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* Name */}
      <Field label="Full Name">
        <input
          className="glass-input"
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="John Doe"
          required
        />
      </Field>

      {/* Email */}
      <Field label="Email Address">
        <input
          className="glass-input"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="john@company.com"
          required
        />
      </Field>

      {/* Password (only needed for add) */}
      {!initialData.id && (
        <Field label="Password">
          <input
            className="glass-input"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="••••••••"
            required
          />
        </Field>
      )}

      {/* Department + Job Title in 2-col grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Department">
          <input
            className="glass-input"
            type="text"
            name="department"
            value={form.department}
            onChange={handleChange}
            placeholder="Engineering"
          />
        </Field>

        <Field label="Job Title">
          <input
            className="glass-input"
            type="text"
            name="jobTitle"
            value={form.jobTitle}
            onChange={handleChange}
            placeholder="Software Developer"
          />
        </Field>
      </div>

      {/* Role */}
      <Field label="Role">
        <select
          className="glass-input"
          name="role"
          value={form.role}
          onChange={handleChange}
        >
          <option value="EMPLOYEE">Employee</option>
          <option value="HR">HR</option>
        </select>
      </Field>

      {/* Submit button */}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Saving...</span>
          </>
        ) : (
          submitLabel
        )}
      </button>
    </form>
  );
};

export default EmployeeForm;
