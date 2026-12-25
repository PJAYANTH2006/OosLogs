import React from 'react';
import { Activity, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

const STATS = [
  { label: 'Total', value: 0, icon: Activity, color: '#6366f1' },
  { label: 'Healthy', value: 0, icon: CheckCircle2, color: '#10b981' },
  { label: 'Degraded', value: 0, icon: AlertTriangle, color: '#f59e0b' },
  { label: 'Down', value: 0, icon: XCircle, color: '#ef4444' },
];

export default function SummaryCards({ logs }) {
  const stats = [
    { ...STATS[0], value: logs.length },
    { ...STATS[1], value: logs.filter((l) => l.status === 'healthy').length },
    { ...STATS[2], value: logs.filter((l) => l.status === 'degraded').length },
    { ...STATS[3], value: logs.filter((l) => l.status === 'down').length },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '12px',
        padding: '16px',
      }}
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          style={{
            background: '#1f2937',
            borderRadius: '10px',
            padding: '16px',
            border: '1px solid #374151',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <span
              style={{
                color: '#9ca3af',
                fontSize: '0.875rem',
                fontWeight: 500,
                display: 'block',
                marginBottom: '4px',
              }}
            >
              {stat.label}
            </span>
            <span
              style={{
                color: '#f3f4f6',
                fontSize: '1.875rem',
                fontWeight: 700,
              }}
            >
              {stat.value}
            </span>
          </div>
          <stat.icon
            style={{ color: stat.color, width: 28, height: 28 }}
          />
        </div>
      ))}
    </div>
  );
}
