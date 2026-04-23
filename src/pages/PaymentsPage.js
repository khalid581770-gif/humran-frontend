import React, { useEffect, useState } from 'react';
import { paymentsAPI, coursesAPI } from '../services/api';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';

export default function PaymentsPage() {
  const [report, setReport]   = useState([]);
  const [courses, setCourses] = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ course_id:'', amount_paid:'', payment_date:'', payment_method:'تحويل', reference_no:'', notes:'' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [year, setYear]       = useState(new Date().getFullYear());

  const load = () => {
    setLoading(true);
    Promise.all([
      paymentsAPI.getReport({ year }),
      coursesAPI.getAll({ status: 'مؤكدة' }),
    ]).then(([rr, cr]) => { setReport(rr.data); setCourses(cr.data); })
      .catch(() => toast.error('تعذّر التحميل'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [year]);

  const totalBilled  = report.reduce((s, r) => s + Number(r.total_amount || 0), 0);
  const totalPaid    = report.reduce((s, r) => s + Number(r.paid_amount || 0), 0);
  const totalRemain  = totalBilled - totalPaid;

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await paymentsAPI.create(form);
      toast.success('تم تسجيل الدفعة');
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'حدث خطأ'); }
    finally { setSaving(false); }
  };

  const inp = (f) => ({
    value: form[f], onChange: e => setForm({ ...form, [f]: e.target.value }),
    style: { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e0e0e0', fontSize:14, fontFamily:"'Tajawal', sans-serif", boxSizing:'border-box' },
  });

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:700 }}>المدفوعات</h1>
          <p style={{ margin:'4px 0 0', color:'#888', fontSize:13 }}>التقارير المالية وتسجيل الدفعات</p>
        </div>
        <div style={{ display:'flex', gap:12 }}>
          <select value={year} onChange={e => setYear(e.target.value)} style={{ padding:'8px 14px', borderRadius:8, border:'1px solid #e0e0e0', fontSize:14, fontFamily:"'Tajawal',sans-serif" }}>
            {[2024,2025,2026,2027].map(y => <option key={y}>{y}</option>)}
          </select>
          <button onClick={() => setModal(true)} style={{ background:'linear-gradient(135deg,#F07F2E,#E05A10)', border:'none', borderRadius:10, color:'#fff', padding:'9px 18px', fontSize:14, fontWeight:600, cursor:'pointer', fontFamily:"'Tajawal',sans-serif" }}>+ تسجيل دفعة</button>
        </div>
      </div>

      {/* ملخص */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginBottom:24 }}>
        {[
          { label:'إجمالي المستحقات', value:totalBilled, color:'#4F46E5' },
          { label:'إجمالي المحصّل',   value:totalPaid,   color:'#059669' },
          { label:'إجمالي المتبقي',   value:totalRemain, color:'#DC2626' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background:'#fff', borderRadius:14, padding:'20px 24px', boxShadow:'0 2px 12px rgba(0,0,0,0.06)', borderTop:`4px solid ${color}` }}>
            <div style={{ fontSize:13, color:'#888', marginBottom:6 }}>{label}</div>
            <div style={{ fontSize:22, fontWeight:700, color }}>{value.toLocaleString('ar-SA')} <span style={{ fontSize:12, color:'#aaa' }}>ر.س</span></div>
          </div>
        ))}
      </div>

      {/* جدول التقرير */}
      <div style={{ background:'#fff', borderRadius:16, boxShadow:'0 2px 12px rgba(0,0,0,0.06)', overflow:'hidden' }}>
        {loading ? <div style={{ padding:60, textAlign:'center', color:'#888' }}>⏳ جارٍ التحميل...</div> : (
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
            <thead>
              <tr style={{ background:'#F8F9FC', borderBottom:'2px solid #EEF0F5' }}>
                {['الدورة','الجهة','التاريخ','إجمالي المبلغ','المدفوع','المتبقي','نسبة السداد'].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'right', fontWeight:600, color:'#555' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.map((r, i) => {
                const pct = r.total_amount > 0 ? Math.round((r.paid_amount / r.total_amount) * 100) : 0;
                return (
                  <tr key={r.id} style={{ borderBottom:'1px solid #F0F0F0', background: i%2===0?'#fff':'#FAFAFA' }}>
                    <td style={{ padding:'12px 16px', fontWeight:600 }}>{r.name}</td>
                    <td style={{ padding:'12px 16px', color:'#666', fontSize:13 }}>{r.institute_name||'—'}</td>
                    <td style={{ padding:'12px 16px', color:'#666', fontSize:13 }}>{r.start_date?.slice(0,10)}</td>
                    <td style={{ padding:'12px 16px', fontWeight:600 }}>{Number(r.total_amount).toLocaleString('ar-SA')}</td>
                    <td style={{ padding:'12px 16px', color:'#059669', fontWeight:600 }}>{Number(r.paid_amount).toLocaleString('ar-SA')}</td>
                    <td style={{ padding:'12px 16px', color: r.remaining > 0 ? '#DC2626':'#059669', fontWeight:600 }}>{Number(r.remaining).toLocaleString('ar-SA')}</td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ background:'#F0F0F0', borderRadius:20, height:8, overflow:'hidden' }}>
                        <div style={{ background: pct>=100?'#059669':'#F07F2E', height:'100%', width:`${Math.min(pct,100)}%`, borderRadius:20 }} />
                      </div>
                      <span style={{ fontSize:11, color:'#888' }}>{pct}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="تسجيل دفعة جديدة">
        <form onSubmit={handleSave}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            <div style={{ gridColumn:'1 / -1' }}>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>الدورة *</label>
              <select {...inp('course_id')} required>
                <option value="">— اختر الدورة —</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>المبلغ (ر.س) *</label>
              <input type="number" {...inp('amount_paid')} required min="1" step="0.01" />
            </div>
            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>تاريخ الدفع *</label>
              <input type="date" {...inp('payment_date')} required />
            </div>
            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>طريقة الدفع</label>
              <select {...inp('payment_method')}>{['تحويل','نقدي','شيك','أخرى'].map(m => <option key={m}>{m}</option>)}</select>
            </div>
            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>رقم الحوالة</label>
              <input {...inp('reference_no')} placeholder="اختياري" />
            </div>
            <div style={{ gridColumn:'1 / -1' }}>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>ملاحظات</label>
              <textarea {...inp('notes')} rows={2} style={{ ...inp('notes').style, resize:'vertical' }} />
            </div>
          </div>
          <div style={{ display:'flex', gap:10, marginTop:20, justifyContent:'flex-end' }}>
            <button type="button" onClick={() => setModal(false)} style={{ padding:'9px 20px', borderRadius:8, border:'1px solid #e0e0e0', background:'#fff', cursor:'pointer', fontFamily:"'Tajawal',sans-serif" }}>إلغاء</button>
            <button type="submit" disabled={saving} style={{ padding:'9px 24px', borderRadius:8, border:'none', background:'linear-gradient(135deg,#F07F2E,#E05A10)', color:'#fff', fontWeight:600, cursor:saving?'not-allowed':'pointer', fontFamily:"'Tajawal',sans-serif" }}>{saving?'جارٍ الحفظ...':'حفظ'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
