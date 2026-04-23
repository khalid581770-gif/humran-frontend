import React, { useEffect, useState } from 'react';
import { institutesAPI } from '../services/api';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';

const EMPTY = { name:'', contact_person:'', phone:'', email:'', notes:'' };

export default function InstitutesPage() {
  const [list, setList]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]     = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    institutesAPI.getAll()
      .then(r => setList(r.data))
      .catch(() => toast.error('تعذّر التحميل'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (i) => { setEditing(i.id); setForm({ name:i.name, contact_person:i.contact_person||'', phone:i.phone||'', email:i.email||'', notes:i.notes||'' }); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) await institutesAPI.update(editing, form);
      else         await institutesAPI.create(form);
      toast.success(editing ? 'تم التحديث' : 'تمت الإضافة');
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'حدث خطأ'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('حذف هذه الجهة؟')) return;
    try { await institutesAPI.remove(id); toast.success('تم الحذف'); load(); }
    catch { toast.error('تعذّر الحذف'); }
  };

  const inp = (f) => ({
    value: form[f], onChange: e => setForm({ ...form, [f]: e.target.value }),
    style: { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e0e0e0', fontSize:14, fontFamily:"'Tajawal',sans-serif", boxSizing:'border-box' },
  });

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:700 }}>الجهات والمعاهد</h1>
          <p style={{ margin:'4px 0 0', color:'#888', fontSize:13 }}>{list.length} جهة مسجلة</p>
        </div>
        <button onClick={openAdd} style={{ background:'linear-gradient(135deg,#F07F2E,#E05A10)', border:'none', borderRadius:10, color:'#fff', padding:'10px 20px', fontSize:14, fontWeight:600, cursor:'pointer', fontFamily:"'Tajawal',sans-serif" }}>+ إضافة جهة</button>
      </div>

      {loading ? <div style={{ padding:60, textAlign:'center', color:'#888' }}>⏳ جارٍ التحميل...</div> : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:16 }}>
          {list.map(inst => (
            <div key={inst.id} style={{ background:'#fff', borderRadius:14, padding:22, boxShadow:'0 2px 12px rgba(0,0,0,0.06)', borderTop:'4px solid #4F46E5' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                <div style={{ flex:1 }}>
                  <h3 style={{ margin:'0 0 4px', fontSize:15, fontWeight:700, color:'#1a1a2e' }}>{inst.name}</h3>
                  {inst.contact_person && <div style={{ fontSize:13, color:'#888' }}>👤 {inst.contact_person}</div>}
                </div>
                <div style={{ background:'#EEF2FF', color:'#4F46E5', borderRadius:20, padding:'3px 10px', fontSize:12, fontWeight:600, whiteSpace:'nowrap', marginRight:8 }}>
                  {inst.courses_count} دورة
                </div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:5, marginBottom:14, fontSize:13 }}>
                {inst.phone && <div style={{ color:'#555' }}>📞 {inst.phone}</div>}
                {inst.email && <div style={{ color:'#555' }}>✉️ {inst.email}</div>}
                {inst.notes && <div style={{ color:'#888', fontSize:12, borderTop:'1px solid #F0F0F0', paddingTop:8, marginTop:4 }}>{inst.notes}</div>}
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => openEdit(inst)} style={{ flex:1, padding:'7px 0', background:'#EEF2FF', color:'#4F46E5', border:'none', borderRadius:8, cursor:'pointer', fontSize:13, fontFamily:"'Tajawal',sans-serif", fontWeight:600 }}>تعديل</button>
                <button onClick={() => handleDelete(inst.id)} disabled={inst.courses_count > 0} style={{
                  flex:1, padding:'7px 0', background: inst.courses_count > 0 ? '#F9FAFB' : '#FEF2F2',
                  color: inst.courses_count > 0 ? '#D1D5DB' : '#DC2626',
                  border:'none', borderRadius:8,
                  cursor: inst.courses_count > 0 ? 'not-allowed' : 'pointer',
                  fontSize:13, fontFamily:"'Tajawal',sans-serif", fontWeight:600,
                  title: inst.courses_count > 0 ? 'لا يمكن حذف جهة لها دورات' : '',
                }}>حذف</button>
              </div>
            </div>
          ))}
          {list.length === 0 && (
            <div style={{ gridColumn:'1/-1', padding:60, textAlign:'center', color:'#aaa', background:'#fff', borderRadius:14 }}>📭 لا توجد جهات مسجلة</div>
          )}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'تعديل الجهة' : 'إضافة جهة جديدة'}>
        <form onSubmit={handleSave}>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>اسم الجهة *</label>
              <input {...inp('name')} required placeholder="اسم المعهد أو الجهة" />
            </div>
            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>المسؤول / المنسق</label>
              <input {...inp('contact_person')} placeholder="اسم الشخص المسؤول" />
            </div>
            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>رقم الجوال</label>
              <input {...inp('phone')} placeholder="05xxxxxxxx" />
            </div>
            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>البريد الإلكتروني</label>
              <input type="email" {...inp('email')} placeholder="example@email.com" />
            </div>
            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>ملاحظات</label>
              <textarea {...inp('notes')} rows={3} style={{ ...inp('notes').style, resize:'vertical' }} />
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
