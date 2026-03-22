// components/Navbar.jsx
// Top navigation bar with page title and controls

import { useLocation } from 'react-router-dom';

// Map routes to page titles
const pageTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Welcome back 👋' },
  '/employees': { title: 'Employees', subtitle: 'Manage your workforce' },
  '/employees/add': { title: 'Add Employee', subtitle: 'Create a new profile' },
  '/attendance': { title: 'Attendance', subtitle: 'Track daily attendance' },
  '/leave-requests': { title: 'Leave Requests', subtitle: 'Manage time-off requests' },
  '/analytics': { title: 'Analytics', subtitle: 'AI-powered insights' },
};

const Navbar = ({ onMenuClick }) => {
  const location = useLocation();
  const { title, subtitle } = pageTitles[location.pathname] || { title: 'EmpAI', subtitle: '' };
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/5 bg-black/20 backdrop-blur-sm flex-shrink-0">

      {/* Left: Hamburger + Title */}
      <div className="flex items-center gap-4">
        {/* Mobile hamburger */}
        <button
          onClick={onMenuClick}
          className="lg:hidden text-white/50 hover:text-white transition-colors p-1"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div>
          <h2 className="font-display font-bold text-white text-xl leading-none">{title}</h2>
          {subtitle && <p className="text-white/35 text-xs mt-0.5">{subtitle}</p>}
        </div>
      </div>

      {/* Right: Date + Notification bell */}
      <div className="flex items-center gap-3">
        {/* Date pill */}
        <div className="hidden sm:flex items-center gap-2 glass px-3 py-1.5 rounded-full">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-white/50 text-xs font-medium">{dateStr}</span>
        </div>

        {/* Notification bell */}
        <button className="relative glass w-9 h-9 rounded-xl flex items-center justify-center text-white/40 hover:text-white/80 transition-all hover:scale-105">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4.5 h-4.5 w-[18px] h-[18px]">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {/* Notification dot */}
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-400 rounded-full" />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
