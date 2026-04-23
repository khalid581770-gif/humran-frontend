import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './Sidebar';
import NotificationBell from '../ui/NotificationBell';
import { useAuth } from '../../context/AuthContext';

const PAGE_TITLES = {
  '/':           'لوحة التحكم',
  '/courses':    'الدورات التدريبية',
  '/payments':   'المدفوعات',
  '/calendar':   'التقويم',
  '/messages':   'الرسائل',
  '/excel':      'ربط Excel',
  '/institutes': 'الجهات والمعاهد',
  '/settings':   'الإعدادات',
  '/stats':      'الإحصائيات',
};

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user }    = useAuth();
  const location    = useLocation();
  const title       = PAGE_TITLES[location.pathname] || '';

  return (
    <div style={{
      display: 'flex', direction: 'rtl', minHeight: '100vh',
      background: '#F4F6FA', fontFamily: "'Tajawal', sans-serif",
    }}>
      <Toaster position="top-center" toastOptions={{
        style: { fontFamily: "'Tajawal', sans-serif", direction: 'rtl', borderRadius: 10 },
        success: { style: { background: '#ECFDF5', color: '#065F46' } },
        error:   { style: { background: '#FEF2F2', color: '#991B1B' } },
      }} />

      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top Bar */}
        <div style={{
          background: '#fff', borderBottom: '1px solid #F0F0F0',
          padding: '12px 28px', display: 'flex',
          justifyContent: 'space-between', alignItems: 'center',
          position: 'sticky', top: 0, zIndex: 50,
        }}>
          <span style={{ fontWeight: 700, fontSize: 16, color: '#1a1a2e' }}>{title}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <NotificationBell />
            <div style={{ fontSize: 13, color: '#888' }}>
              👤 <strong style={{ color: '#1a1a2e' }}>{user?.display_name}</strong>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main style={{ flex: 1, padding: '28px', overflow: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
