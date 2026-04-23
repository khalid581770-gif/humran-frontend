import React, { useState, useEffect } from 'react';
import { coursesAPI } from '../../services/api';

export default function NotificationBell() {
  const [alerts, setAlerts]     = useState([]);
  const [open, setOpen]         = useState(false);
  const [loading, setLoading]   = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      // نجلب الدورات القادمة خلال 7 أيام
      const res = await coursesAPI.getAll({ status: 'مؤكدة' });
      const today = new Date();
      const in7   = new Date(today.getTime() + 7 * 86400000);

      const upcoming = res.data.filter(c => {
        const d = new Date(c.start_date);
        return d >= today && d <= in7;
      });
      setAlerts(upcoming);
    } catch { /* صامت */ }
    finally { setLoading(false); }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 5 * 60 * 1000); // كل 5 دقائق
    return () => clearInterval(interval);
  }, []);

  const daysUntil = (dateStr) => {
    const diff = Math.ceil((new Date(dateStr) - new Date()) / 86400000);
    if (diff === 0) return 'اليوم';
    if (diff === 1) return 'غداً';
    return `بعد ${diff} أيام`;
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => { setOpen(!open); if (!open) load(); }}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 20, position: 'relative', padding: '4px 8px',
          lineHeight: 1,
        }}
        title="التنبيهات"
      >
        🔔
        {alerts.length > 0 && (
          <span style={{
            position: 'absolute', top: 0, left: 0,
            background: '#DC2626', color: '#fff',
            borderRadius: '50%', width: 16, height: 16,
            fontSize: 9, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>{alerts.length}</span>
        )}
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 90 }} />
          <div style={{
            position: 'absolute', top: '100%', left: 0,
            background: '#fff', borderRadius: 12,
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
            border: '1px solid #F0F0F0',
            width: 300, zIndex: 100,
            maxHeight: 400, overflow: 'auto',
          }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #F0F0F0', fontWeight: 700, fontSize: 14 }}>
              🔔 دورات قادمة ({alerts.length})
            </div>
            {loading ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#888', fontSize: 13 }}>⏳ جارٍ التحميل...</div>
            ) : alerts.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#aaa', fontSize: 13 }}>
                ✅ لا توجد دورات خلال 7 أيام
              </div>
            ) : (
              alerts.map(c => (
                <div key={c.id} style={{
                  padding: '12px 16px', borderBottom: '1px solid #F9F9F9',
                  fontSize: 13,
                }}>
                  <div style={{ fontWeight: 600, color: '#1a1a2e', marginBottom: 4 }}>{c.name}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#888', fontSize: 12 }}>
                    <span>📅 {c.start_date?.slice(0, 10)}</span>
                    <span style={{
                      background: '#FFFBEB', color: '#D97706',
                      padding: '2px 8px', borderRadius: 20, fontWeight: 600,
                    }}>{daysUntil(c.start_date)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
