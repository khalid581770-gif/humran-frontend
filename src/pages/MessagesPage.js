import React, { useEffect, useState } from 'react';
import { messagesAPI } from '../services/api';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

export default function MessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [sending, setSending]   = useState(false);
  const [view, setView]         = useState('compose'); // compose | history
  const [form, setForm]         = useState({ to_email:'', subject:'', body:'' });
  const [selected, setSelected] = useState(null);

  const load = () => {
    messagesAPI.getAll()
      .then(r => setMessages(r.data))
      .catch(() => toast.error('تعذّر تحميل الرسائل'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSend = async (e) => {
    e.preventDefault(); setSending(true);
    try {
      await messagesAPI.send(form);
      toast.success('تم إرسال البريد بنجاح ✉️');
      setForm({ to_email:'', subject:'', body:'' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل الإرسال — تحقق من إعدادات SMTP');
    } finally { setSending(false); }
  };

  const inp = (f) => ({
    value: form[f], onChange: e => setForm({ ...form, [f]: e.target.value }),
    style: { width:'100%', padding:'10px 14px', borderRadius:9, border:'1px solid #E5E7EB', fontSize:14, fontFamily:"'Tajawal',sans-serif", boxSizing:'border-box', outline:'none' },
  });

  const templates = [
    { label:'تأكيد دورة', body:'السلام عليكم،\n\nيسعدنا إبلاغكم بأنه تم تأكيد الدورة التدريبية.\n\nتفضلوا بقبول وافر الاحترام والتقدير،\nم. عايض آل حمران' },
    { label:'تذكير بموعد', body:'السلام عليكم،\n\nتذكير بموعد الدورة التدريبية القادمة.\n\nنأمل حضوركم في الوقت المحدد.\n\nشكراً،\nم. عايض آل حمران' },
    { label:'شهادة شكر', body:'السلام عليكم،\n\nنشكركم على حسن التعاون ونتطلع إلى شراكة متواصلة.\n\nتفضلوا بقبول خالص التقدير،\nم. عايض آل حمران' },
  ];

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:700 }}>الرسائل</h1>
          <p style={{ margin:'4px 0 0', color:'#888', fontSize:13 }}>{messages.length} رسالة في السجل</p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {['compose','history'].map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              padding:'8px 18px', borderRadius:8, border:'none', cursor:'pointer',
              background: view===v ? '#0F2744' : '#F3F4F6',
              color: view===v ? '#fff' : '#555',
              fontFamily:"'Tajawal',sans-serif", fontWeight:600, fontSize:13,
            }}>{v==='compose' ? '✉️ رسالة جديدة' : '📋 السجل'}</button>
          ))}
        </div>
      </div>

      {view === 'compose' ? (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20 }}>
          {/* نموذج الإرسال */}
          <div style={{ background:'#fff', borderRadius:16, padding:28, boxShadow:'0 2px 12px rgba(0,0,0,0.06)' }}>
            <form onSubmit={handleSend}>
              <div style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontSize:13, color:'#555', marginBottom:6, fontWeight:600 }}>إلى (البريد الإلكتروني) *</label>
                <input type="email" {...inp('to_email')} required placeholder="example@email.com" />
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontSize:13, color:'#555', marginBottom:6, fontWeight:600 }}>الموضوع *</label>
                <input {...inp('subject')} required placeholder="موضوع الرسالة" />
              </div>
              <div style={{ marginBottom:20 }}>
                <label style={{ display:'block', fontSize:13, color:'#555', marginBottom:6, fontWeight:600 }}>نص الرسالة *</label>
                <textarea
                  {...inp('body')}
                  required rows={10}
                  placeholder="اكتب نص الرسالة هنا..."
                  style={{ ...inp('body').style, resize:'vertical', lineHeight:1.7 }}
                />
              </div>
              <div style={{ display:'flex', justifyContent:'flex-end' }}>
                <button type="submit" disabled={sending} style={{
                  padding:'11px 28px', borderRadius:10, border:'none',
                  background: sending ? '#9CA3AF' : 'linear-gradient(135deg,#0F2744,#1B3A5C)',
                  color:'#fff', fontWeight:700, fontSize:15, cursor: sending ? 'not-allowed' : 'pointer',
                  fontFamily:"'Tajawal',sans-serif",
                }}>{sending ? '⏳ جارٍ الإرسال...' : '🚀 إرسال'}</button>
              </div>
            </form>
          </div>

          {/* القوالب الجاهزة */}
          <div>
            <div style={{ background:'#fff', borderRadius:16, padding:20, boxShadow:'0 2px 12px rgba(0,0,0,0.06)', marginBottom:16 }}>
              <h3 style={{ margin:'0 0 14px', fontSize:15, fontWeight:700 }}>📝 قوالب جاهزة</h3>
              {templates.map(t => (
                <button key={t.label} onClick={() => setForm(f => ({ ...f, subject: t.label, body: t.body }))} style={{
                  width:'100%', padding:'10px 14px', borderRadius:9,
                  border:'1px solid #E5E7EB', background:'#F9FAFB',
                  cursor:'pointer', textAlign:'right', marginBottom:8,
                  fontFamily:"'Tajawal',sans-serif", fontSize:13, color:'#1a1a2e',
                  transition:'all 0.15s',
                }}
                  onMouseEnter={e => { e.target.style.background='#EEF2FF'; e.target.style.borderColor='#4F46E5'; }}
                  onMouseLeave={e => { e.target.style.background='#F9FAFB'; e.target.style.borderColor='#E5E7EB'; }}
                >{t.label}</button>
              ))}
            </div>

            <div style={{ background:'#FFFBEB', borderRadius:12, padding:16 }}>
              <div style={{ fontSize:12, color:'#92400E', lineHeight:1.7 }}>
                💡 <strong>ملاحظة:</strong> تأكد من ضبط إعدادات SMTP في صفحة الإعدادات قبل الإرسال.
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* سجل الرسائل */
        <div style={{ background:'#fff', borderRadius:16, boxShadow:'0 2px 12px rgba(0,0,0,0.06)', overflow:'hidden' }}>
          {loading ? <div style={{ padding:60, textAlign:'center', color:'#888' }}>⏳ جارٍ التحميل...</div>
          : messages.length === 0 ? <div style={{ padding:60, textAlign:'center', color:'#aaa' }}>📭 لا توجد رسائل</div>
          : (
            <div style={{ display:'flex', height:500 }}>
              {/* قائمة الرسائل */}
              <div style={{ width:320, borderLeft:'1px solid #F0F0F0', overflow:'auto' }}>
                {messages.map(m => (
                  <div key={m.id} onClick={() => setSelected(m)} style={{
                    padding:'14px 16px', cursor:'pointer', borderBottom:'1px solid #F5F5F5',
                    background: selected?.id===m.id ? '#EEF2FF' : '#fff',
                    transition:'background 0.15s',
                  }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                      <span style={{ fontWeight:600, fontSize:13, color:'#1a1a2e' }}>{m.to_email}</span>
                      <Badge status={m.status} />
                    </div>
                    <div style={{ fontSize:13, color:'#555', marginBottom:3 }}>{m.subject}</div>
                    <div style={{ fontSize:11, color:'#aaa' }}>{m.created_at?.slice(0,16)}</div>
                  </div>
                ))}
              </div>

              {/* محتوى الرسالة */}
              {selected ? (
                <div style={{ flex:1, padding:24, overflow:'auto' }}>
                  <div style={{ marginBottom:16, paddingBottom:16, borderBottom:'1px solid #F0F0F0' }}>
                    <h3 style={{ margin:'0 0 8px', fontSize:17, fontWeight:700 }}>{selected.subject}</h3>
                    <div style={{ fontSize:13, color:'#888' }}>
                      إلى: <strong>{selected.to_email}</strong> &nbsp;|&nbsp; {selected.created_at?.slice(0,16)}
                      &nbsp;|&nbsp; <Badge status={selected.status} />
                    </div>
                  </div>
                  <div style={{ fontSize:14, lineHeight:1.9, color:'#333', whiteSpace:'pre-wrap' }}>{selected.body}</div>
                </div>
              ) : (
                <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', color:'#aaa', fontSize:15 }}>
                  اختر رسالة للعرض
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
