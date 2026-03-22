// components/EmployeeTable.jsx
// Reusable table for listing employees with actions

import { useNavigate } from 'react-router-dom';

// Small helper to get role badge style
const getRoleBadge = (role) => {
  const map = {
    HR: 'badge-warning',
    EMPLOYEE: 'badge-info',
  };
  return map[role?.toUpperCase()] || 'badge-info';
};

// Avatar initials generator
const getInitials = (name) => {
  if (!name) return '??';
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
};

const EmployeeTable = ({ employees, onDelete, loading }) => {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="glass rounded-2xl overflow-hidden">
        <div className="p-8 text-center text-white/30 animate-pulse">Loading employees...</div>
      </div>
    );
  }

  if (!employees || employees.length === 0) {
    return (
      <div className="glass rounded-2xl p-12 text-center">
        <div className="text-5xl mb-4">👥</div>
        <p className="text-white/50 font-medium">No employees found</p>
        <p className="text-white/25 text-sm mt-1">Try adjusting your search filters</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full glass-table">
          <thead>
            <tr>
              <th className="text-left">Employee</th>
              <th className="text-left">Email</th>
              <th className="text-left">Department</th>
              <th className="text-left">Role</th>
              <th className="text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id} className="transition-colors">
                {/* Employee name + avatar */}
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                      {getInitials(emp.name)}
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{emp.name}</p>
                      <p className="text-white/30 text-xs">ID: {emp.id}</p>
                    </div>
                  </div>
                </td>

                {/* Email */}
                <td>
                  <span className="text-white/60 text-sm">{emp.email}</span>
                </td>

                {/* Department */}
                <td>
                  <span className="text-white/70 text-sm">{emp.department || '—'}</span>
                </td>

                {/* Role badge */}
                <td>
                  <span className={getRoleBadge(emp.role)}>{emp.role || 'EMPLOYEE'}</span>
                </td>

                {/* Action buttons */}
                <td>
                  <div className="flex items-center gap-2">
                    {/* Edit */}
                    <button
                      onClick={() => navigate(`/employees/edit/${emp.id}`)}
                      className="w-8 h-8 rounded-lg bg-violet-500/10 hover:bg-violet-500/20 text-violet-400 flex items-center justify-center transition-all hover:scale-110"
                      title="Edit"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => onDelete && onDelete(emp.id)}
                      className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center transition-all hover:scale-110"
                      title="Delete"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14H6L5 6" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M9 6V4h6v2" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeeTable;
