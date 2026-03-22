// components/DashboardCard.jsx
// Reusable stat card with glass effect and gradient icon

const DashboardCard = ({ title, value, subtitle, icon, gradient, trend }) => {
  return (
    <div className="glass p-6 rounded-2xl hover:scale-[1.02] transition-all duration-300 group cursor-default glow-purple animate-slide-up">

      {/* Header row */}
      <div className="flex items-start justify-between mb-4">
        {/* Icon box with gradient */}
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <span className="text-white text-xl">{icon}</span>
        </div>

        {/* Trend indicator */}
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${
            trend >= 0
              ? 'bg-green-500/10 text-green-400'
              : 'bg-red-500/10 text-red-400'
          }`}>
            <span>{trend >= 0 ? '↑' : '↓'}</span>
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>

      {/* Value */}
      <div className="font-display font-bold text-3xl text-white mb-1">
        {value ?? <span className="inline-block w-16 h-8 bg-white/5 rounded animate-pulse" />}
      </div>

      {/* Title */}
      <p className="text-white/50 text-sm font-medium">{title}</p>

      {/* Subtitle */}
      {subtitle && (
        <p className="text-white/25 text-xs mt-1">{subtitle}</p>
      )}
    </div>
  );
};

export default DashboardCard;
