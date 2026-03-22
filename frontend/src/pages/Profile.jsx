// pages/Profile.jsx
// Employee profile page - view and edit personal information

import { useState, useEffect } from 'react';
import { profileAPI } from '../services/api';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [form, setForm] = useState({
    phoneNumber: '',
    address: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await profileAPI.getProfile();
      const profileData = res.data;
      setProfile(profileData);
      setForm({
        phoneNumber: profileData.phoneNumber || '',
        address: profileData.address || ''
      });
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      showMessage('error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await profileAPI.updateProfile(form);
      setProfile(res.data);
      setEditing(false);
      showMessage('success', '✅ Profile updated successfully!');
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({
      phoneNumber: profile?.phoneNumber || '',
      address: profile?.address || ''
    });
    setEditing(false);
  };

  if (loading) {
    return (
      <div className="p-6 animate-fade-in">
        <div className="glass rounded-2xl p-8 text-center">
          <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/40">Loading profile...</p>
        </div>
      </div>
    );
  }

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

      {/* Profile Header */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-500 flex items-center justify-center shadow-lg text-2xl font-bold text-white">
              {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="font-display font-bold text-white text-2xl">{profile?.name}</h1>
              <p className="text-white/40 text-sm">{profile?.jobTitle} • {profile?.department}</p>
            </div>
          </div>
          
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="btn-primary py-2 px-4 text-sm flex items-center gap-2"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit Profile
            </button>
          )}
        </div>

        {/* Profile Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="font-display font-bold text-white text-lg mb-4">Basic Information</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <p className="text-white bg-white/5 rounded-lg px-3 py-2 text-sm">{profile?.email}</p>
              </div>

              <div>
                <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-1">
                  Employee ID
                </label>
                <p className="text-white bg-white/5 rounded-lg px-3 py-2 text-sm">#{profile?.id}</p>
              </div>

              <div>
                <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-1">
                  Role
                </label>
                <p className="text-white bg-white/5 rounded-lg px-3 py-2 text-sm">{profile?.role || 'Employee'}</p>
              </div>

              <div>
                <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-1">
                  Status
                </label>
                <span className={`inline-block px-2 py-1 rounded-lg text-xs font-medium ${
                  profile?.status === 'ACTIVE' 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                }`}>
                  {profile?.status}
                </span>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="font-display font-bold text-white text-lg mb-4">Contact Information</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                {editing ? (
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={form.phoneNumber}
                    onChange={handleChange}
                    className="glass-input"
                    placeholder="+1234567890"
                  />
                ) : (
                  <p className="text-white bg-white/5 rounded-lg px-3 py-2 text-sm">
                    {profile?.phoneNumber || 'Not provided'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-1">
                  Address
                </label>
                {editing ? (
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    className="glass-input resize-none"
                    rows={3}
                    placeholder="Your address..."
                  />
                ) : (
                  <p className="text-white bg-white/5 rounded-lg px-3 py-2 text-sm min-h-[80px]">
                    {profile?.address || 'Not provided'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Assigned HR */}
        <div className="mt-8 pt-6 border-t border-white/10">
          <h3 className="font-display font-bold text-white text-lg mb-4">Your HR Contact</h3>
          {profile?.assignedHrName ? (
            <div className="glass-light rounded-xl p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {profile.assignedHrName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{profile.assignedHrName}</p>
                <p className="text-white/40 text-xs">{profile.assignedHrEmail}</p>
              </div>
            </div>
          ) : (
            <p className="text-white/30 text-sm">No HR assigned yet.</p>
          )}
        </div>

        {/* Performance Metrics (Read-only) */}
        {(profile?.performanceRating || profile?.attendanceRate) && (          <div className="mt-8 pt-6 border-t border-white/10">
            <h3 className="font-display font-bold text-white text-lg mb-4">Performance Metrics</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profile?.performanceRating && (
                <div className="glass-light rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/60 text-sm">Performance Rating</span>
                    <span className="text-violet-400 font-bold text-lg">
                      {profile.performanceRating}/5.0
                    </span>
                  </div>
                  <div className="mt-2 bg-white/10 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-violet-500 to-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${(profile.performanceRating / 5) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {profile?.attendanceRate && (
                <div className="glass-light rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/60 text-sm">Attendance Rate</span>
                    <span className="text-green-400 font-bold text-lg">
                      {profile.attendanceRate}%
                    </span>
                  </div>
                  <div className="mt-2 bg-white/10 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all"
                      style={{ width: `${profile.attendanceRate}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Edit Actions */}
        {editing && (
          <div className="mt-6 pt-6 border-t border-white/10 flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary py-2 px-6 text-sm flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                    <polyline points="17,21 17,13 7,13 7,21" />
                    <polyline points="7,3 7,8 15,8" />
                  </svg>
                  Save Changes
                </>
              )}
            </button>
            <button
              onClick={handleCancel}
              className="glass-light py-2 px-6 text-sm text-white/60 hover:text-white rounded-xl transition-all"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
    