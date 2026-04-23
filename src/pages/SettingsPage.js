import React, { useEffect, useState } from 'react';
import { settingsAPI } from '../services/api';
import toast from 'react-hot-toast';

const TABS = ['عام','SMTP','المستخدمون'];

export default function SettingsPage() {
  const [settings, setSettings] = useState({});
  const [users, setUsers]       = useState([]);
  const [tab, setTab]           = useState('عام');
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [newUser, setNewUser]   = useState({ username:'', password:'', display_name:'', role:'viewer' });
  const [addingUser, setAddingUser] = useState(false);

  useEffect(() => {
    Promise.all([settingsAPI.getAll(), settingsAPI.getUsers()])
      .then(([sr, ur]) => { setSettings(sr.data); setUsers(ur.data); })
      .catch(() => toast.error('تعذّر تحميل الإعدادات'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsAPI.update(settings);
      toast.success('تم حفظ الإعدادات ✅');
    } catch { toast.error('فشل الحفظ'); }
    finally { setSaving(false); }
  };

  const handleLogoUpload = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setLogoPreview(URL.createObjectURL(f));
    const form = new FormData();
    form.append('logo', f);
    try {
      await settingsAPI.uploadLogo(form);
      toast.success('تم رفع الشعار');
    } catch { toast.error('فشل رفع الشعار'); }
  };

  const handleAddUser = async (e) => {
    e.preventDefault(); setAddingUser(true);
    try {
      await settingsAPI.createUser(newUser);
      toast.success('تم إنشاء المستخدم');
      setNewUser({ username:'', password:'', display_name:'', role:'viewer' });
      const ur = await settingsAPI.getUsers();
      setUsers(ur.data);
    } catch (err) { toast.error(err.response?.data?.message || 'فشل الإنشاء'); }
    finally { setAddingUser(false); }
  };

  const set = (k, v) => setSettings(s => ({ ...s, [k]: v }));

  const inp = (k, type='text') => ({
    type, value: settings[k] || '',
    onChange: e => set(k, e.target.value),
    style: { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #E5E7EB', fontSize:14, fontFamily:"'Tajawal',sans-serif", boxSizing:'border-box' },
  });

  const uInp = (k) => ({
    value: newUser[k], onChange: e => setNewUser(u => ({ ...u, [k]: e.target.value })),
    style: { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #E5E7EB', fontSize:14, fontFamily:"'Tajawal',sans-serif", boxSizing:'border-box' },
  });

  if (loading) return <div style={{ padding:60, textAlign:'center', color:'#888' }}>⏳ جارٍ التحميل...</div>;

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ margin:0, fontSize:22, fontWeight:700 }}>الإعدادات</h1>
        <p style={{ margin:'4px 0 0', color:'#888', fontSize:13 }}>تخصيص المنصة وإدارة المستخدمين</p>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:4, marginBottom:24, background:'#F3F4F6', borderRadius:10, padding:4, width:'fit-content' }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:'8px 20px', borderRadius:8, border:'none', cursor:'pointer',
            background: tab===t ? '#fff' : 'transparent',
            color: tab===t ? '#1a1a2e' : '#6B7280',
            fontFamily:"'Tajawal',sans-serif", fontWeight: tab===t ? 700 : 400,
            fontSize:14, boxShadow: tab===t ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
          }}>{t}</button>
        ))}
      </div>

      <div style={{ background:'#fff', borderRadius:16, padding:28, boxShadow:'0 2px 12px rgba(0,0,0,0.06)' }}>

        {tab === 'عام' && (
          <div style={{ display:'flex', flexDirection:'column', gap:20, maxWidth:560 }}>
            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6, fontWeight:600 }}>اسم الموقع</label>
              <input {...inp('site_name')} placeholder="منصة م. عايض آل حمران" />
            </div>

            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:10, fontWeight:600 }}>شعار الموقع</label>
              <div style={{ display:'flex', alignItems:'center', gap:16 }}>
                <div style={{ width:80, height:80, borderRadius:12, border:'2px dashed #E5E7EB', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', background:'#F9FAFB' }}>
                  {logoPreview || settings.site_logo
                    ? <img src={logoPreview || settings.site_logo} alt="logo" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                    : <span style={{ fontSize:28 }}>🛡️</span>}
                </div>
                <div>
                  <button onClick={() => document.getElementById('logoInput').click()} style={{
                    padding:'8px 16px', borderRadius:8, border:'1px solid #E5E7EB', background:'#F9FAFB',
                    cursor:'pointer', fontSize:13, fontFamily:"'Tajawal',sans-serif",
                  }}>📁 تغيير الشعار</button>
                  <div style={{ fontSize:11, color:'#aaa', marginTop:4 }}>PNG / JPG — حجم أقصى 2MB</div>
                </div>
                <input id="logoInput" type="file" accept="image/*" style={{ display:'none' }} onChange={handleLogoUpload} />
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div>
                <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6, fontWeight:600 }}>اللون الأساسي</label>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <input type="color" value={settings.primary_color || '#1B3A5C'} onChange={e => set('primary_color', e.target.value)} style={{ width:48, height:40, borderRadius:8, border:'1px solid #E5E7EB', cursor:'pointer' }} />
                  <input {...inp('primary_color')} style={{ ...inp('primary_color').style, flex:1 }} />
                </div>
              </div>
              <div>
                <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6, fontWeight:600 }}>اللون المميز</label>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <input type="color" value={settings.accent_color || '#F07F2E'} onChange={e => set('accent_color', e.target.value)} style={{ width:48, height:40, borderRadius:8, border:'1px solid #E5E7EB', cursor:'pointer' }} />
                  <input {...inp('accent_color')} style={{ ...inp('accent_color').style, flex:1 }} />
                </div>
              </div>
            </div>

            <div>
              <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6, fontWeight:600 }}>العملة</label>
              <select value={settings.currency || 'ريال'} onChange={e => set('currency', e.target.value)} style={{ width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #E5E7EB', fontSize:14, fontFamily:"'Tajawal',sans-serif" }}>
                {['ريال','دولار','يورو','درهم'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div style={{ paddingTop:8, borderTop:'1px solid #F0F0F0' }}>
              <button onClick={handleSave} disabled={saving} style={{
                padding:'11px 28px', borderRadius:10, border:'none',
                background: saving ? '#9CA3AF' : 'linear-gradient(135deg,#F07F2E,#E05A10)',
                color:'#fff', fontWeight:700, fontSize:15, cursor: saving ? 'not-allowed' : 'pointer',
                fontFamily:"'Tajawal',sans-serif",
              }}>{saving ? 'جارٍ الحفظ...' : '💾 حفظ الإعدادات'}</button>
            </div>
          </div>
        )}

        {tab === 'SMTP' && (
          <div style={{ display:'flex', flexDirection:'column', gap:16, maxWidth:560 }}>
            <div style={{ background:'#FFFBEB', borderRadius:10, padding:14, fontSize:13, color:'#92400E' }}>
              💡 لاستخدام Gmail، فعّل "App Password" من إعدادات الحساب وضعها هنا.
            </div>
            {[
              ['smtp_host',      'SMTP Host',    'smtp.gmail.com'],
              ['smtp_port',      'SMTP Port',    '587'],
              ['smtp_user',      'البريد المُرسِل', 'your@email.com'],
              ['smtp_pass',      'كلمة المرور (App Password)', ''],
              ['smtp_from_name', 'الاسم المُرسِل',  'م. عايض آل حمران'],
            ].map(([k, label, ph]) => (
              <div key={k}>
                <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6, fontWeight:600 }}>{label}</label>
                <input {...inp(k, k === 'smtp_pass' ? 'password' : 'text')} placeholder={ph} />
              </div>
            ))}
            <div style={{ paddingTop:8, borderTop:'1px solid #F0F0F0' }}>
              <button onClick={handleSave} disabled={saving} style={{ padding:'11px 28px', borderRadius:10, border:'none', background: saving?'#9CA3AF':'linear-gradient(135deg,#F07F2E,#E05A10)', color:'#fff', fontWeight:700, fontSize:15, cursor:saving?'not-allowed':'pointer', fontFamily:"'Tajawal',sans-serif" }}>
                {saving ? 'جارٍ الحفظ...' : '💾 حفظ'}
              </button>
            </div>
          </div>
        )}

        {tab === 'المستخدمون' && (
          <div>
            {/* إضافة مستخدم */}
            <h3 style={{ margin:'0 0 16px', fontSize:15, fontWeight:700 }}>إضافة مستخدم جديد</h3>
            <form onSubmit={handleAddUser} style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:28, padding:20, background:'#F9FAFB', borderRadius:12 }}>
              {[
                ['username',     'اسم المستخدم *',  'username'],
                ['display_name', 'الاسم للعرض',     'الاسم الكامل'],
                ['password',     'كلمة المرور *',   'password'],
              ].map(([k, label, ph]) => (
                <div key={k}>
                  <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>{label}</label>
                  <input {...uInp(k)} type={k==='password'?'password':'text'} required={['username','password'].includes(k)} placeholder={ph} />
                </div>
              ))}
              <div>
                <label style={{ fontSize:13, color:'#555', display:'block', marginBottom:6 }}>الصلاحية</label>
                <select value={newUser.role} onChange={e => setNewUser(u => ({ ...u, role: e.target.value }))} style={{ width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #E5E7EB', fontSize:14, fontFamily:"'Tajawal',sans-serif" }}>
                  <option value="viewer">مشاهد</option>
                  <option value="admin">مشرف</option>
                </select>
              </div>
              <div style={{ gridColumn:'1/-1', display:'flex', justifyContent:'flex-end' }}>
                <button type="submit" disabled={addingUser} style={{ padding:'9px 24px', borderRadius:8, border:'none', background:'linear-gradient(135deg,#059669,#047857)', color:'#fff', fontWeight:700, cursor:addingUser?'not-allowed':'pointer', fontFamily:"'Tajawal',sans-serif" }}>
                  {addingUser ? 'جارٍ الإنشاء...' : '+ إنشاء مستخدم'}
                </button>
              </div>
            </form>

            {/* قائمة المستخدمين */}
            <h3 style={{ margin:'0 0 14px', fontSize:15, fontWeight:700 }}>المستخدمون ({users.length})</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {users.map(u => (
                <div key={u.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 18px', background:'#F9FAFB', borderRadius:10, border:'1px solid #F0F0F0' }}>
                  <div>
                    <div style={{ fontWeight:600, fontSize:14 }}>{u.display_name}</div>
                    <div style={{ fontSize:12, color:'#888' }}>@{u.username}</div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <span style={{ background: u.role==='admin' ? '#EEF2FF':'#F3F4F6', color: u.role==='admin'?'#4F46E5':'#6B7280', padding:'3px 10px', borderRadius:20, fontSize:12, fontWeight:600 }}>
                      {u.role==='admin' ? 'مشرف' : 'مشاهد'}
                    </span>
                    <span style={{ background: u.is_active ? '#ECFDF5':'#FEF2F2', color: u.is_active?'#059669':'#DC2626', padding:'3px 10px', borderRadius:20, fontSize:12 }}>
                      {u.is_active ? 'نشط' : 'معطّل'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
