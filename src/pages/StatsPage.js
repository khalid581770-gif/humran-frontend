import React, { useState } from 'react';
import { useAnnualReport, useYearComparison } from '../hooks/useStats';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, RadialBarChart,
  RadialBar, Legend,
} from 'recharts';

const COLORS = ['#4F46E5','#059669','#F07F2E','#DC2626','#D97706'];

function KPI({ label, value, sub, color = '#4F46E5', icon }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 14, padding: '20px 22px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
      borderRight: `4px solid ${color}`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 6 }}>{label}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#1a1a2e' }}>{value}</div>
          {sub && <div style={{ fontSize: 11, color: '#aaa', marginTop: 4 }}>{sub}</div>}
        </div>
        <span style={{ fontSize: 28, opacity: 0.8 }}>{icon}</span>
      </div>
    </div>
  );
}

function ChangeArrow({ current, previous }) {
  if (!previous || previous === 0) return null;
  const pct   = Math.round(((current - previous) / previous) * 100);
  const up    = pct >= 0;
  return (
    <span style={{ fontSize: 12, color: up ? '#059669' : '#DC2626', fontWeight: 600, marginRight: 6 }}>
      {up ? '▲' : '▼'} {Math.abs(pct)}%
    </span>
  );
}

export default function StatsPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const { data, loading } = useAnnualReport(year);
  const { data: cmp }     = useYearComparison();

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, gap: 12, color: '#888' }}>
      <div style={{ width: 24, height: 24, border: '3px solid #F07F2E', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <span>جارٍ تحميل الإحصائيات...</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const s = data?.summary || {};

  const statusData = [
    { name: 'مكتملة',    value: Number(s.completed  || 0), color: '#059669' },
    { name: 'مؤكدة',     value: Number(s.confirmed  || 0), color: '#4F46E5' },
    { name: 'مجدولة',    value: Number(s.scheduled  || 0), color: '#D97706' },
    { name: 'ملغية',     value: Number(s.cancelled  || 0), color: '#DC2626' },
  ].filter(d => d.value > 0);

  const collectRate = s.total_billed > 0
    ? Math.round((s.total_collected / s.total_billed) * 100)
    : 0;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>الإحصائيات والتقارير</h1>
          <p style={{ margin: '4px 0 0', color: '#888', fontSize: 13 }}>تقرير شامل لأداء الدورات التدريبية</p>
        </div>
        <select value={year} onChange={e => setYear(Number(e.target.value))} style={{
          padding: '8px 16px', borderRadius: 8, border: '1px solid #e0e0e0',
          background: '#fff', fontSize: 14, fontFamily: "'Tajawal', sans-serif", cursor: 'pointer',
        }}>
          {[2024, 2025, 2026, 2027].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      {/* مقارنة سنوية */}
      {cmp && (
        <div style={{ background: 'linear-gradient(135deg, #0F2744, #1B3A5C)', borderRadius: 16, padding: '20px 24px', marginBottom: 24, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
          {[
            { label: 'إجمالي الدورات', curr: cmp.current.total_courses, prev: cmp.previous.total_courses, icon: '📚' },
            { label: 'المبلغ المستحق', curr: Number(cmp.current.billed || 0).toLocaleString('ar-SA'), prev: Number(cmp.previous.billed || 0), icon: '💵', suffix: ' ر.س' },
            { label: 'المبلغ المحصّل', curr: Number(cmp.current.collected || 0).toLocaleString('ar-SA'), prev: Number(cmp.previous.collected || 0), icon: '💰', suffix: ' ر.س' },
          ].map(({ label, curr, prev, icon, suffix }) => (
            <div key={label}>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 6 }}>{icon} {label}</div>
              <div style={{ color: '#fff', fontSize: 20, fontWeight: 700 }}>
                <ChangeArrow current={typeof curr === 'string' ? Number(curr.replace(/,/g,'')) : curr} previous={prev} />
                {curr}{suffix || ''}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, marginTop: 3 }}>
                {cmp.previous.year}: {typeof prev === 'number' ? prev.toLocaleString('ar-SA') : prev}{suffix || ''}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        <KPI label="إجمالي الدورات"    value={s.total_courses || 0}   icon="📚" color="#4F46E5" />
        <KPI label="إجمالي أيام التدريب" value={`${s.total_days || 0} يوم`} icon="📅" color="#F07F2E" />
        <KPI label="نسبة التحصيل"    value={`${collectRate}%`}         icon="💳" color="#059669"
          sub={`${Number(s.total_collected||0).toLocaleString('ar-SA')} من ${Number(s.total_billed||0).toLocaleString('ar-SA')} ر.س`} />
        <KPI label="معدل الإلغاء"     value={`${s.total_courses > 0 ? Math.round((s.cancelled/s.total_courses)*100) : 0}%`} icon="❌" color="#DC2626" sub={`${s.cancelled || 0} دورة ملغية`} />
      </div>

      {/* الرسوم البيانية الرئيسية */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 20, marginBottom: 24 }}>

        {/* أعلى الجهات */}
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700 }}>🏆 أعلى الجهات إيراداً</h3>
          {data?.topInstitutes?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.topInstitutes} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fontFamily: 'Tajawal' }} width={120} />
                <Tooltip contentStyle={{ fontFamily: 'Tajawal', borderRadius: 8 }} formatter={v => [`${Number(v).toLocaleString('ar-SA')} ر.س`, 'الإيرادات']} />
                <Bar dataKey="revenue" fill="#4F46E5" radius={[0, 6, 6, 0]} name="الإيرادات" />
              </BarChart>
            </ResponsiveContainer>
          ) : <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>لا توجد بيانات</div>}
        </div>

        {/* توزيع الحالات */}
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700 }}>📊 توزيع حالات الدورات</h3>
          {statusData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                    {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontFamily: 'Tajawal', borderRadius: 8 }} formatter={v => [v, 'دورة']} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                {statusData.map(d => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: d.color, display: 'inline-block' }} />
                    <span style={{ color: '#555' }}>{d.name}: <strong>{d.value}</strong></span>
                  </div>
                ))}
              </div>
            </>
          ) : <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>لا توجد بيانات</div>}
        </div>
      </div>

      {/* نسبة التحصيل المالي */}
      <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: 24 }}>
        <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700 }}>💰 التحصيل المالي</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          {[
            { label: 'إجمالي المستحق', value: Number(s.total_billed || 0), color: '#4F46E5' },
            { label: 'تم تحصيله',     value: Number(s.total_collected || 0), color: '#059669' },
            { label: 'متبقٍ',          value: Number(s.total_billed || 0) - Number(s.total_collected || 0), color: '#DC2626' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ textAlign: 'center', padding: '16px 0' }}>
              <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>{label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color }}>{value.toLocaleString('ar-SA')}</div>
              <div style={{ fontSize: 11, color: '#aaa' }}>ريال سعودي</div>
              <div style={{ background: '#F0F0F0', borderRadius: 20, height: 6, marginTop: 10, overflow: 'hidden' }}>
                <div style={{
                  background: color, height: '100%', borderRadius: 20,
                  width: `${s.total_billed > 0 ? Math.min((value / s.total_billed) * 100, 100) : 0}%`,
                  transition: 'width 1s ease',
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* أكثر الدورات تكراراً */}
      {data?.topCourses?.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>🔁 أكثر الدورات تكراراً</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: '#F8F9FC', borderBottom: '2px solid #EEF0F5' }}>
                {['#', 'اسم الدورة', 'عدد مرات التكرار', 'إجمالي الإيراد'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600, color: '#555' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.topCourses.map((c, i) => (
                <tr key={c.name} style={{ borderBottom: '1px solid #F0F0F0' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 700, color: COLORS[i] }}>{i + 1}</td>
                  <td style={{ padding: '10px 14px', fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{ background: '#EEF2FF', color: '#4F46E5', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                      {c.count} مرة
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px', fontWeight: 600, color: '#059669' }}>
                    {Number(c.total || 0).toLocaleString('ar-SA')} ر.س
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
