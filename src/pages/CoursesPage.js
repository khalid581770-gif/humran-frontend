import React, { useEffect, useState, useCallback } from 'react';
import { coursesAPI, institutesAPI } from '../services/api';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

const EMPTY = { name:'', start_date:'', end_date:'', start_time:'', location:'', mode:'أونلاين', daily_rate:'', total_days:'1', status:'مجدولة', institute_id:'', notes:'' };
const STATUSES = ['مجدولة','مؤكدة','مكتملة','ملغية','غير مؤكدة'];
const MODES    = ['أونلاين','حضوري','حضوري/أونلاين'];

export default function CoursesPage() {
  const [courses, setCourses]       = useState([]);
  const [institutes, setInstitutes] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modal, setModal]           = useState(false);
  const [editing, setEditing]       = useState(null);
  const [form, setForm]             = useState(EMPTY);
  const [search, setSearch]         = useState('');
  const [filterStatus, setFilter]   = useState('');
  const [saving, setSaving]         = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      coursesAPI.getAll({ search, status: filterStatus }),
      institutesAPI.getAll(),
    ]).then(([cr, ir]) => {
      setCourses(cr.data);
      setInstitutes(ir.data);
    }).catch(() => toast.error('تعذّر تحميل البيانات'))
      .finally(() => setLoading(false));
  }, [search, filterStatus]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (c) => {
    setEditing(c.id);
    setForm({
      name: c.name, start_date: c.start_date?.slice(0,10), end_date: c.end_date?.slice(0,10),
      start_time: c.start_time || '', location: c.location || '', mode: c.mode,
      daily_rate: c.daily_rate, total_days: c.total_days, status: c.status,
      institute_id: c.institute_id || '', notes: c.notes || '',
    });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) await coursesAPI.update(editing, form);
      else         await coursesAPI.create(form);
      toast.success(editing ? 'تم التحديث' : 'تمت الإضافة');
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل تريد حذف هذه الدورة؟')) return;
    try {
      await coursesAPI.remove(id);
      toast.success('تم الحذف');
      load();
    } catch { toast.error('تعذّر الحذف'); }
  };

  const inp = (field) => ({
    value: form[field],
    onChange: e => setForm({ ...form, [field]: e.target.value }),
    style: {
      width: '100%', padding: '9px 12px', borderRadius: 8,
      border: '1px solid #e0e0e0', fontSize: 14,
      fontFamily: "'Tajawal', sans-serif", boxSizing: 'border-box',
    },
  });

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>الدورات التدريبية</h1>
          <p style={{ margin: '4px 0 0', color: '#888', fontSize: 13 }}>{courses.length} دورة</p>
        </div>
        <button onClick={openAdd} style={{
          background: 'linear-gradient(135deg, #F07F2E, #E05A10)',
          border: 'none', borderRadius: 10, color: '#fff',
          padding: '10px 20px', fontSize: 14, fontWeight: 600,
          cursor: 'pointer', fontFamily: "'Tajawal', sans-serif",
        }}>+ إضافة دورة</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <input
          placeholder="🔍 بحث باسم الدورة..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, padding: '9px 14px', borderRadius: 9, border: '1px solid #e0e0e0', fontSize: 14, fontFamily: "'Tajawal', sans-serif" }}
        />
        <select
          value={filterStatus}
          onChange={e => setFilter(e.target.value)}
          style={{ padding: '9px 14px', borderRadius: 9, border: '1px solid #e0e0e0', fontSize: 14, fontFamily: "'Tajawal', sans-serif" }}
        >
          <option value="">كل الحالات</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#888' }}>⏳ جارٍ التحميل...</div>
        ) : courses.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#aaa' }}>📭 لا توجد دورات</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: '#F8F9FC', borderBottom: '2px solid #EEF0F5' }}>
                {['اسم الدورة','تاريخ البدء','المعهد','النوع','المبلغ','الحالة','إجراءات'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600, color: '#555', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {courses.map((c, i) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #F0F0F0', background: i % 2 === 0 ? '#fff' : '#FAFAFA' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: '#1a1a2e', maxWidth: 200 }}>{c.name}</td>
                  <td style={{ padding: '12px 16px', color: '#555', whiteSpace: 'nowrap' }}>{c.start_date?.slice(0,10)}</td>
                  <td style={{ padding: '12px 16px', color: '#555', fontSize: 13 }}>{c.institute_name || '—'}</td>
                  <td style={{ padding: '12px 16px', color: '#555', fontSize: 12 }}>{c.mode}</td>
                  <td style={{ padding: '12px 16px', color: '#1a1a2e', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {Number(c.total_amount || 0).toLocaleString('ar-SA')} <span style={{ color: '#888', fontSize: 11 }}>ر.س</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}><Badge status={c.status} /></td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => openEdit(c)} style={{
                        background: '#EEF2FF', color: '#4F46E5', border: 'none',
                        borderRadius: 7, padding: '5px 12px', cursor: 'pointer', fontSize: 12,
                        fontFamily: "'Tajawal', sans-serif",
                      }}>تعديل</button>
                      <button onClick={() => handleDelete(c.id)} style={{
                        background: '#FEF2F2', color: '#DC2626', border: 'none',
                        borderRadius: 7, padding: '5px 12px', cursor: 'pointer', fontSize: 12,
                        fontFamily: "'Tajawal', sans-serif",
                      }}>حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal الإضافة/التعديل */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'تعديل دورة' : 'إضافة دورة جديدة'}>
        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>اسم الدورة *</label>
              <input {...inp('name')} required placeholder="اسم البرنامج التدريبي" />
            </div>
            <div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>تاريخ البدء *</label>
              <input type="date" {...inp('start_date')} required />
            </div>
            <div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>تاريخ الانتهاء *</label>
              <input type="date" {...inp('end_date')} required />
            </div>
            <div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>وقت البدء</label>
              <input type="time" {...inp('start_time')} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>المبلغ اليومي (ر.س)</label>
              <input type="number" {...inp('daily_rate')} min="0" step="0.01" />
            </div>
            <div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>عدد الأيام</label>
              <input type="number" {...inp('total_days')} min="1" />
            </div>
            <div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>نوع التدريب</label>
              <select {...inp('mode')}>{MODES.map(m => <option key={m}>{m}</option>)}</select>
            </div>
            <div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>الموقع</label>
              <input {...inp('location')} placeholder="zoom / الرياض..." />
            </div>
            <div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>الحالة</label>
              <select {...inp('status')}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
            </div>
            <div>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>الجهة</label>
              <select {...inp('institute_id')}>
                <option value="">— اختر الجهة —</option>
                {institutes.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 13, color: '#555', display: 'block', marginBottom: 6 }}>ملاحظات</label>
              <textarea {...inp('notes')} rows={3} style={{ ...inp('notes').style, resize: 'vertical' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setModal(false)} style={{
              padding: '9px 20px', borderRadius: 8, border: '1px solid #e0e0e0',
              background: '#fff', cursor: 'pointer', fontFamily: "'Tajawal', sans-serif",
            }}>إلغاء</button>
            <button type="submit" disabled={saving} style={{
              padding: '9px 24px', borderRadius: 8, border: 'none',
              background: 'linear-gradient(135deg, #F07F2E, #E05A10)',
              color: '#fff', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer',
              fontFamily: "'Tajawal', sans-serif",
            }}>{saving ? 'جارٍ الحفظ...' : 'حفظ'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
