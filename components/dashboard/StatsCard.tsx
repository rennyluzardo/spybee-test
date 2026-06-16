'use client';

interface StatsCardProps {
  label: string;
  value: string | number;
  change?: string;
  icon: React.ReactNode;
  color: string;
}

export default function StatsCard({ label, value, change, icon, color }: StatsCardProps) {
  return (
    <div className="stats-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="stats-label">{label}</div>
        <div style={{ color, opacity: 0.7 }}>{icon}</div>
      </div>
      <div className="stats-value" style={{ color }}>
        {value}
      </div>
      {change && <div className="stats-change">{change}</div>}
    </div>
  );
}
