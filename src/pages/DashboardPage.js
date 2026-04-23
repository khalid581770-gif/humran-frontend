import React, { useEffect, useState } from 'react';
import { coursesAPI } from '../services/api';
import StatCard from '../components/ui/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import toast from 'react-hot-toast';

const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

export default function DashboardPage() {
  const [stats, setStats]   = useState(null);
  const [year, setYear]     = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    coursesAPI.getDashboard({ year })
      .then(r => setStats(r.data))
      .catch(() => toast.error('تعذّر تحميل الإحصائيات'))
      .finally(() => setLoading(false));
  }, [year]);

  if (loading) return <div style={{ textAlign: 'center', padding: 80, color: '#888', fontSize: 18 }}>⏳ جارٍ التحميل...</div>;

  const byStatus = Object.fromEntries((stats?.status_counts || []).map(s => [s.status, s.count]));
  const monthlyData = MONTHS.map((m, i) => {
    const found = (stats?.monthly_stats || []).find(s => s.month === i + 1);
    return { name: m.slice(0, 3), courses: found?.courses_count || 0, revenue: parseFloat(found?.revenue || 0) };
  });

  const totalCourses = Object.values(byStatus).reduce((a, b) => a + Number(b), 0);
  const upcoming = stats?.upcoming_course;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#1a1a2e' }}>لوحة التحكم</h1>
            <p style={{ margin: '4px 0 0', color: '#888', fontSize: 14 }}>نظرة عامة على أداء الدورات التدريبية</p>
          </div>
          <select
            value={year}
            onChange={e => setYear(e.target.value)}
            style={{
              padding: '8px 16px', borderRadius: 8, border: '1px solid #e0e0e0',
              background: '#fff', fontSize: 14, fontFamily: "'Tajawal', sans-serif", cursor: 'pointer',
            }}
          >
            {[2024, 2025, 2026, 2027].map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* بطاقات الإحصائيات */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard title="إجمالي الدورات"   value={totalCourses}                         icon="📚" color="#4F46E5" />
        <StatCard title="دورات ملغية"       value={byStatus['ملغية'] || 0}               icon="❌" color="#DC2626" />
        <StatCard title="دورات مؤكدة"       value={byStatus['مؤكدة'] || 0}               icon="✅" color="#059669" />
        <StatCard
          title="إجمالي الإيرادات"
          value={`${Number(stats?.total_revenue || 0).toLocaleString('ar-SA')} ر.س`}
          icon="💰" color="#F07F2E"
        />
      </div>

      {/* أقرب دورة */}
      {upcoming && (
        <div style={{
          background: 'linear-gradient(135deg, #0F2744, #1B3A5C)',
          borderRadius: 16, padding: '20px 24px', marginBottom: 28,
          display: 'flex', alignItems: 'center', gap: 16,
        }}>
          <div style={{ fontSize: 36 }}>🔔</div>
          <div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginBottom: 4 }}>أقرب دورة قادمة</div>
            <div style={{ color: '#fff', fontSize: 17, fontWeight: 700 }}>{upcoming.name}</div>
            <div style={{ color: '#F07F2E', fontSize: 13, marginTop: 4 }}>
              📅 {upcoming.start_date?.slice(0,10)} &nbsp;|&nbsp; 📍 {upcoming.location || 'غير محدد'}
            </div>
          </div>
        </div>
      )}

      {/* الرسوم البيانية */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h3 style={{ margin: '0 0 20px', fontSize: 15, color: '#1a1a2e' }}>عدد الدورات شهرياً</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: 'Tajawal' }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontFamily: 'Tajawal', borderRadius: 8 }} />
              <Bar dataKey="courses" fill="#4F46E5" radius={[4, 4, 0, 0]} name="دورات" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h3 style={{ margin: '0 0 20px', fontSize: 15, color: '#1a1a2e' }}>الإيرادات الشهرية (ر.س)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: 'Tajawal' }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontFamily: 'Tajawal', borderRadius: 8 }} formatter={v => [`${v.toLocaleString('ar-SA')} ر.س`, 'الإيرادات']} />
              <Line type="monotone" dataKey="revenue" stroke="#F07F2E" strokeWidth={2.5} dot={{ r: 4, fill: '#F07F2E' }} name="إيرادات" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
