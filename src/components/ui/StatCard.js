import React from 'react';
export default function StatCard({ title, value, icon, color = '#1D9E75', sub }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 16, padding: '24px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
      borderTop: `4px solid ${color}`,
      display: 'flex', alignItems: 'center', gap: 18,
    }}>
      <div style={{
        width: 56, height: 56, borderRadius: 14,
        background: color + '18',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 26, flexShrink: 0,
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 13, color: '#888', marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: '#1a1a2e', lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: '#aaa', marginTop: 4 }}>{sub}</div>}
      </div>
    </div>
  );
}
