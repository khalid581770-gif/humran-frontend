import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { path: '/',           icon: '📊', label: 'لوحة التحكم' },
  { path: '/courses',    icon: '📚', label: 'الدورات' },
  { path: '/calendar',   icon: '📅', label: 'التقويم' },
  { path: '/payments',   icon: '💰', label: 'المدفوعات' },
  { path: '/stats',      icon: '📈', label: 'الإحصائيات' },
  { path: '/institutes', icon: '🏢', label: 'الجهات' },
  { path: '/messages',   icon: '✉️',  label: 'الرسائل' },
  { path: '/excel',      icon: '📁', label: 'Excel' },
  { path: '/settings',   icon: '⚙️',  label: 'الإعدادات' },
];

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <aside style={{
      width: collapsed ? 64 : 240,
      minHeight: '100vh',
      background: '#0F2744',
      display: 'flex', flexDirection: 'column',
      transition: 'width 0.25s ease',
      overflow: 'hidden', flexShrink: 0,
      fontFamily: "'Tajawal', sans-serif",
      borderLeft: '1px solid rgba(255,255,255,0.05)',
    }}>
      {/* Logo */}
      <div style={{
        padding: collapsed ? '20px 14px' : '24px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, #F07F2E, #E05A10)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
          boxShadow: '0 4px 12px rgba(240,127,46,0.3)',
        }}>🛡️</div>
        {!collapsed && (
          <div style={{ overflow: 'hidden' }}>
            <div style={{ color: '#fff', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>م. عايض آل حمران</div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 10, whiteSpace: 'nowrap' }}>منصة الدورات التدريبية</div>
          </div>
        )}
      </div>

      {/* Toggle */}
      <button onClick={() => setCollapsed(!collapsed)} style={{
        background: 'none', border: 'none', cursor: 'pointer',
        color: 'rgba(255,255,255,0.3)', padding: '6px',
        textAlign: 'center', fontSize: 16,
        transition: 'color 0.2s', margin: '4px 0',
      }}
        onMouseEnter={e => e.target.style.color = '#F07F2E'}
        onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.3)'}
      >{collapsed ? '→' : '←'}</button>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '4px 0', overflowY: 'auto' }}>
        {NAV.map(({ path, icon, label }) => (
          <NavLink key={path} to={path} end={path === '/'} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 12,
            padding: collapsed ? '11px 14px' : '11px 20px',
            textDecoration: 'none',
            color: isActive ? '#F07F2E' : 'rgba(255,255,255,0.55)',
            background: isActive ? 'rgba(240,127,46,0.10)' : 'transparent',
            borderRight: isActive ? '3px solid #F07F2E' : '3px solid transparent',
            transition: 'all 0.15s', fontSize: 14,
            fontWeight: isActive ? 600 : 400,
            whiteSpace: 'nowrap',
          })}>
            <span style={{ fontSize: 18, flexShrink: 0 }}>{icon}</span>
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: collapsed ? '16px 8px' : '16px 20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        {!collapsed && (
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            👤 {user?.display_name}
          </div>
        )}
        <button onClick={() => { logout(); navigate('/login'); }} style={{
          width: '100%', padding: collapsed ? '8px 0' : '8px 12px',
          background: 'rgba(240,127,46,0.10)',
          border: '1px solid rgba(240,127,46,0.2)',
          borderRadius: 8, color: '#F07F2E',
          cursor: 'pointer', fontSize: 13,
          fontFamily: "'Tajawal', sans-serif", fontWeight: 600,
        }}>{collapsed ? '🚪' : '🚪 خروج'}</button>
      </div>
    </aside>
  );
}
