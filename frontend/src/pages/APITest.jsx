// pages/APITest.jsx
// Simple API testing page to verify backend connections

import { useState } from 'react';
import { authAPI, employeeAPI, attendanceAPI, leaveAPI, profileAPI } from '../services/api';

const APITest = () => {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});

  const testAPI = async (name, apiCall) => {
    setLoading(prev => ({ ...prev, [name]: true }));
    try {
      const result = await apiCall();
      setResults(prev => ({ 
        ...prev, 
        [name]: { 
          success: true, 
          data: result.data,
          status: result.status 
        } 
      }));
    } catch (error) {
      setResults(prev => ({ 
        ...prev, 
        [name]: { 
          success: false, 
          error: error.response?.data || error.message,
          status: error.response?.status 
        } 
      }));
    } finally {
      setLoading(prev => ({ ...prev, [name]: false }));
    }
  };

  const tests = [
    {
      name: 'Profile',
      call: () => profileAPI.getProfile(),
      description: 'Get current user profile'
    },
    {
      name: 'Attendance History',
      call: () => attendanceAPI.getHistory({ 
        startDate: '2024-03-01', 
        endDate: '2024-03-17' 
      }),
      description: 'Get attendance history'
    },
    {
      name: 'My Leave Requests',
      call: () => leaveAPI.getMyRequests(),
      description: 'Get my leave requests'
    },
    {
      name: 'Employees (HR)',
      call: () => employeeAPI.getAll(),
      description: 'Get all employees (HR only)'
    },
    {
      name: 'Pending Leaves (HR)',
      call: () => leaveAPI.getPending(),
      description: 'Get pending leave requests (HR only)'
    }
  ];

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div className="glass rounded-2xl p-6">
        <h2 className="font-display font-bold text-white text-xl mb-4">API Connection Test</h2>
        <p className="text-white/40 text-sm mb-6">
          Test your backend API connections. Make sure you're logged in first.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tests.map((test) => (
            <div key={test.name} className="glass-light rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-white font-semibold text-sm">{test.name}</h3>
                  <p className="text-white/30 text-xs">{test.description}</p>
                </div>
                <button
                  onClick={() => testAPI(test.name, test.call)}
                  disabled={loading[test.name]}
                  className="btn-primary py-1.5 px-3 text-xs disabled:opacity-50"
                >
                  {loading[test.name] ? 'Testing...' : 'Test'}
                </button>
              </div>

              {results[test.name] && (
                <div className={`mt-3 p-3 rounded-lg text-xs ${
                  results[test.name].success 
                    ? 'bg-green-500/10 border border-green-500/20 text-green-300'
                    : 'bg-red-500/10 border border-red-500/20 text-red-300'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span>{results[test.name].success ? '✅' : '❌'}</span>
                    <span className="font-semibold">
                      Status: {results[test.name].status || 'Unknown'}
                    </span>
                  </div>
                  
                  {results[test.name].success ? (
                    <div>
                      <p className="mb-1">Response received successfully!</p>
                      <details className="text-xs">
                        <summary className="cursor-pointer text-green-400 hover:text-green-300">
                          View Response Data
                        </summary>
                        <pre className="mt-2 p-2 bg-black/20 rounded overflow-auto max-h-32">
                          {JSON.stringify(results[test.name].data, null, 2)}
                        </pre>
                      </details>
                    </div>
                  ) : (
                    <div>
                      <p className="mb-1">Error occurred:</p>
                      <pre className="p-2 bg-black/20 rounded overflow-auto max-h-32">
                        {JSON.stringify(results[test.name].error, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 glass-light rounded-xl">
          <h3 className="text-white font-semibold text-sm mb-2">Current Token Info</h3>
          <div className="text-xs text-white/40 space-y-1">
            <p>Token: {localStorage.getItem('token') ? '✅ Present' : '❌ Missing'}</p>
            <p>User: {localStorage.getItem('user') ? '✅ Present' : '❌ Missing'}</p>
            {localStorage.getItem('user') && (
              <details>
                <summary className="cursor-pointer text-white/60 hover:text-white/80">
                  View User Data
                </summary>
                <pre className="mt-2 p-2 bg-black/20 rounded overflow-auto">
                  {JSON.stringify(JSON.parse(localStorage.getItem('user')), null, 2)}
                </pre>
              </details>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default APITest;