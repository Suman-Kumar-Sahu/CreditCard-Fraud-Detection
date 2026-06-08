import React from 'react';

const KPICard = ({ title, value, icon, color, subtitle, trend }) => {
  const colorClass = `kpi-${color || 'primary'}`;

  return (
    <div className={`card-custom kpi-card ${colorClass}`}>
      <div>
        <div className="kpi-title">{title}</div>
        <div className="kpi-value">{value}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
          {trend && (
            <span 
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: trend.startsWith('+') ? 'var(--error)' : 'var(--success)',
                backgroundColor: trend.startsWith('+') ? 'var(--error-light)' : 'var(--success-light)',
                padding: '2px 6px',
                borderRadius: '6px'
              }}
            >
              {trend}
            </span>
          )}
          <span className="kpi-subtitle">{subtitle}</span>
        </div>
      </div>
      <div className="kpi-avatar">
        {icon}
      </div>
    </div>
  );
};

export default KPICard;
