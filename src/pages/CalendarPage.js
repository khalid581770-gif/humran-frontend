import React, { useEffect, useState, useRef } from 'react';
import { calendarAPI, coursesAPI } from '../services/api';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const DAYS_AR   = ['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'];
const STATUS_COLORS = {
  'مؤكدة': '#059669', 'مجدولة': '#4F46E5',
  'ملغية': '#DC2626', 'مكتملة': '#6B7280', 'غير مؤكدة': '#D97706',
};

function getDaysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
function getFirstDay(y, m)    { return new Date(y, m, 1).getDay(); }

export default function CalendarPage() {
  const today    = new Date();
  const [year, setYear]     = useState(today.getFullYear());
  const [month, setMonth]   = useState(today.getMonth());
  const [events, setEvents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [view, setView] = useState('month'); // month | list

  const load = () => {
    const start = `${year}-${String(month+1).padStart(2,'0')}-01`;
    const lastDay = getDaysInMonth(year, month);
    const end   = `${year}-${String(month+1).padStart(2,'0')}-${lastDay}`;
    calendarAPI.getEvents({ start, end })
      .then(r => setEvents(r.data))
      .catch(() => toast.error('تعذّر تحميل التقويم'));
  };

  useEffect(load, [year, month]);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  // السحب والإفلات
  const handleDrop = async (dayNum, e) => {
    e.preventDefault();
    if (!dragging) return;
    const newDate = `${year}-${String(month+1).padStart(2,'0')}-${String(dayNum).padStart(2,'0')}`;
    try {
      await calendarAPI.updateDate(dragging.id, { event_date: newDate, end_date: newDate });
      toast.success('تم تحديث الموعد');
      load();
    } catch { toast.error('تعذّر التحديث'); }
    setDragging(null);
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay    = getFirstDay(year, month);

  // نبني شبكة الأيام
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const getEventsForDay = (d) => {
    if (!d) return [];
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    return events.filter(ev => {
      const start = ev.event_date?.slice(0,10);
      const end   = (ev.end_date || ev.event_date)?.slice(0,10);
      return dateStr >= start && dateStr <= end;
    });
  };

  const isToday = (d) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:700 }}>التقويم</h1>
          <p style={{ margin:'4px 0 0', color:'#888', fontSize:13 }}>{events.length} حدث هذا الشهر</p>
        </div>
        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
          <button onClick={() => setView(view==='month'?'list':'month')} style={{
            padding:'8px 16px', borderRadius:8, border:'1px solid #e0e0e0',
            background:'#fff', cursor:'pointer', fontSize:13, fontFamily:"'Tajawal',sans-serif",
          }}>{view==='month' ? '📋 قائمة' : '📅 شبكة'}</button>
          <div style={{ display:'flex', alignItems:'center', gap:8, background:'#fff', borderRadius:10, border:'1px solid #e0e0e0', padding:'4px 8px' }}>
            <button onClick={prevMonth} style={{ background:'none', border:'none', cursor:'pointer', fontSize:18, color:'#555', padding:'4px 8px' }}>‹</button>
            <span style={{ fontWeight:700, fontSize:16, minWidth:140, textAlign:'center' }}>
              {MONTHS_AR[month]} {year}
            </span>
            <button onClick={nextMonth} style={{ background:'none', border:'none', cursor:'pointer', fontSize:18, color:'#555', padding:'4px 8px' }}>›</button>
          </div>
          <button onClick={() => { setYear(today.getFullYear()); setMonth(today.getMonth()); }} style={{
            padding:'8px 14px', borderRadius:8, border:'1px solid #e0e0e0',
            background:'#fff', cursor:'pointer', fontSize:13, fontFamily:"'Tajawal',sans-serif",
          }}>اليوم</button>
        </div>
      </div>

      {view === 'month' ? (
        <div style={{ background:'#fff', borderRadius:16, boxShadow:'0 2px 12px rgba(0,0,0,0.06)', overflow:'hidden' }}>
          {/* رأس أيام الأسبوع */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', background:'#F8F9FC', borderBottom:'2px solid #EEF0F5' }}>
            {DAYS_AR.map(d => (
              <div key={d} style={{ padding:'12px 8px', textAlign:'center', fontWeight:600, fontSize:13, color:'#555' }}>{d}</div>
            ))}
          </div>

          {/* شبكة الأيام */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)' }}>
            {cells.map((day, idx) => {
              const evs = getEventsForDay(day);
              return (
                <div
                  key={idx}
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => day && handleDrop(day, e)}
                  style={{
                    minHeight:100, padding:8,
                    borderBottom: idx < cells.length - 7 ? '1px solid #F0F0F0' : 'none',
                    borderLeft: (idx % 7) !== 0 ? '1px solid #F0F0F0' : 'none',
                    background: !day ? '#FAFAFA' : isToday(day) ? '#EEF2FF' : '#fff',
                    transition: 'background 0.15s',
                  }}
                >
                  {day && (
                    <>
                      <div style={{
                        width:28, height:28, borderRadius:'50%',
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:13, fontWeight: isToday(day) ? 700 : 400,
                        background: isToday(day) ? '#4F46E5' : 'transparent',
                        color: isToday(day) ? '#fff' : '#333',
                        marginBottom:4,
                      }}>{day}</div>
                      {evs.slice(0,3).map(ev => (
                        <div
                          key={ev.id}
                          draggable
                          onDragStart={() => setDragging(ev)}
                          onClick={() => setSelected(ev)}
                          title={ev.title}
                          style={{
                            background: STATUS_COLORS[ev.course_status] || '#4F46E5',
                            color:'#fff', borderRadius:5,
                            padding:'2px 6px', fontSize:11,
                            marginBottom:2, cursor:'grab',
                            overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis',
                            maxWidth:'100%',
                          }}
                        >{ev.title}</div>
                      ))}
                      {evs.length > 3 && (
                        <div style={{ fontSize:10, color:'#888', paddingRight:2 }}>+{evs.length-3} أخرى</div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* عرض القائمة */
        <div style={{ background:'#fff', borderRadius:16, boxShadow:'0 2px 12px rgba(0,0,0,0.06)', overflow:'hidden' }}>
          {events.length === 0 ? (
            <div style={{ padding:60, textAlign:'center', color:'#aaa' }}>📭 لا توجد أحداث هذا الشهر</div>
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
              <thead>
                <tr style={{ background:'#F8F9FC', borderBottom:'2px solid #EEF0F5' }}>
                  {['العنوان','تاريخ البدء','تاريخ الانتهاء','الحالة'].map(h => (
                    <th key={h} style={{ padding:'12px 16px', textAlign:'right', fontWeight:600, color:'#555' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {events.map((ev, i) => (
                  <tr key={ev.id} onClick={() => setSelected(ev)} style={{
                    borderBottom:'1px solid #F0F0F0', cursor:'pointer',
                    background: i%2===0 ? '#fff' : '#FAFAFA',
                  }}>
                    <td style={{ padding:'12px 16px', fontWeight:600 }}>
                      <span style={{ display:'inline-block', width:10, height:10, borderRadius:'50%', background: STATUS_COLORS[ev.course_status]||'#4F46E5', marginLeft:8 }} />
                      {ev.title}
                    </td>
                    <td style={{ padding:'12px 16px', color:'#666' }}>{ev.event_date?.slice(0,10)}</td>
                    <td style={{ padding:'12px 16px', color:'#666' }}>{(ev.end_date||ev.event_date)?.slice(0,10)}</td>
                    <td style={{ padding:'12px 16px' }}><Badge status={ev.course_status||'مجدولة'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Popup تفاصيل الحدث */}
      {selected && (
        <div onClick={() => setSelected(null)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
          <div onClick={e => e.stopPropagation()} style={{ background:'#fff', borderRadius:16, padding:28, width:360, boxShadow:'0 24px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
              <h3 style={{ margin:0, fontSize:16, fontWeight:700 }}>{selected.title}</h3>
              <button onClick={() => setSelected(null)} style={{ background:'none', border:'none', fontSize:20, cursor:'pointer', color:'#aaa' }}>✕</button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:10, fontSize:14 }}>
              <div>📅 <span style={{ color:'#888' }}>البدء:</span> {selected.event_date?.slice(0,10)}</div>
              <div>📅 <span style={{ color:'#888' }}>الانتهاء:</span> {(selected.end_date||selected.event_date)?.slice(0,10)}</div>
              {selected.course_status && <div>⚡ <span style={{ color:'#888' }}>الحالة:</span> <Badge status={selected.course_status} /></div>}
              {selected.notes && <div style={{ background:'#F8F9FC', borderRadius:8, padding:'10px 12px', color:'#555', fontSize:13 }}>{selected.notes}</div>}
            </div>
            <div style={{ marginTop:16, padding:'12px 0 0', borderTop:'1px solid #F0F0F0', fontSize:12, color:'#aaa', textAlign:'center' }}>
              اسحب الحدث في التقويم لتغيير موعده
            </div>
          </div>
        </div>
      )}

      {/* مفتاح الألوان */}
      <div style={{ marginTop:16, display:'flex', gap:16, flexWrap:'wrap' }}>
        {Object.entries(STATUS_COLORS).map(([s, c]) => (
          <div key={s} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color:'#666' }}>
            <span style={{ width:12, height:12, borderRadius:3, background:c, display:'inline-block' }} />
            {s}
          </div>
        ))}
      </div>
    </div>
  );
}
