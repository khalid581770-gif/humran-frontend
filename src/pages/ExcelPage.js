import React, { useState } from 'react';
import { excelAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ExcelPage() {
  const [file, setFile]         = useState(null);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [result, setResult]     = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const handleImport = async () => {
    if (!file) return toast.error('اختر ملفاً أولاً');
    setImporting(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await excelAPI.import(form);
      setResult(res.data);
      toast.success(`تم استيراد ${res.data.imported} دورة`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل الاستيراد');
    } finally { setImporting(false); }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await excelAPI.export();
      const url  = URL.createObjectURL(new Blob([res.data]));
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `الدورات_${new Date().toISOString().slice(0,10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('تم تصدير الملف بنجاح');
    } catch { toast.error('فشل التصدير'); }
    finally { setExporting(false); }
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f && (f.name.endsWith('.xlsx') || f.name.endsWith('.xls'))) setFile(f);
    else toast.error('يُقبل فقط ملفات Excel (.xlsx / .xls)');
  };

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ margin:0, fontSize:22, fontWeight:700 }}>ربط Excel</h1>
        <p style={{ margin:'4px 0 0', color:'#888', fontSize:13 }}>استيراد وتصدير بيانات الدورات من/إلى Excel</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

        {/* استيراد */}
        <div style={{ background:'#fff', borderRadius:16, padding:28, boxShadow:'0 2px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
            <div style={{ width:40, height:40, borderRadius:10, background:'#EEF2FF', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>📥</div>
            <div>
              <h2 style={{ margin:0, fontSize:16, fontWeight:700 }}>استيراد من Excel</h2>
              <p style={{ margin:0, fontSize:12, color:'#888' }}>رفع جدول الدورات وإضافتها للنظام</p>
            </div>
          </div>

          {/* منطقة السحب */}
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('fileInput').click()}
            style={{
              border: `2px dashed ${dragOver ? '#4F46E5' : '#D1D5DB'}`,
              borderRadius:12, padding:'36px 24px',
              textAlign:'center', cursor:'pointer',
              background: dragOver ? '#EEF2FF' : '#FAFAFA',
              transition:'all 0.2s', marginBottom:16,
            }}
          >
            <div style={{ fontSize:40, marginBottom:10 }}>📁</div>
            {file ? (
              <>
                <div style={{ fontWeight:600, color:'#1a1a2e', marginBottom:4 }}>{file.name}</div>
                <div style={{ fontSize:12, color:'#888' }}>{(file.size/1024).toFixed(1)} KB</div>
              </>
            ) : (
              <>
                <div style={{ fontWeight:600, color:'#555', marginBottom:4 }}>اسحب الملف هنا أو انقر للاختيار</div>
                <div style={{ fontSize:12, color:'#aaa' }}>يُقبل: .xlsx / .xls</div>
              </>
            )}
          </div>

          <input id="fileInput" type="file" accept=".xlsx,.xls" style={{ display:'none' }}
            onChange={e => setFile(e.target.files[0])} />

          {file && (
            <button
              onClick={() => setFile(null)}
              style={{ background:'none', border:'none', color:'#DC2626', cursor:'pointer', fontSize:13, marginBottom:12, fontFamily:"'Tajawal',sans-serif" }}
            >✕ إزالة الملف</button>
          )}

          <button
            onClick={handleImport}
            disabled={!file || importing}
            style={{
              width:'100%', padding:'12px', borderRadius:10, border:'none',
              background: !file || importing ? '#E5E7EB' : 'linear-gradient(135deg,#4F46E5,#4338CA)',
              color: !file || importing ? '#9CA3AF' : '#fff',
              fontWeight:700, fontSize:15, cursor: !file || importing ? 'not-allowed' : 'pointer',
              fontFamily:"'Tajawal',sans-serif",
            }}
          >{importing ? '⏳ جارٍ الاستيراد...' : '📥 استيراد الآن'}</button>

          {/* نتيجة الاستيراد */}
          {result && (
            <div style={{ marginTop:16, background: result.errors?.length ? '#FFFBEB' : '#ECFDF5', borderRadius:10, padding:16 }}>
              <div style={{ fontWeight:600, color: result.errors?.length ? '#92400E' : '#065F46', marginBottom:8 }}>
                ✅ تم استيراد {result.imported} دورة بنجاح
              </div>
              {result.errors?.length > 0 && (
                <div>
                  <div style={{ fontSize:13, color:'#92400E', marginBottom:6 }}>⚠️ {result.errors.length} سجل بها مشاكل:</div>
                  {result.errors.slice(0,5).map((e,i) => (
                    <div key={i} style={{ fontSize:12, color:'#B45309', marginBottom:2 }}>• {e}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* تنسيق الأعمدة المتوقعة */}
          <div style={{ marginTop:20, background:'#F8F9FC', borderRadius:10, padding:16 }}>
            <div style={{ fontWeight:600, fontSize:13, marginBottom:10, color:'#555' }}>📋 الأعمدة المتوقعة في الملف:</div>
            {[
              ['اليوم', 'الثلاثاء'],
              ['التاريخ', '2025-07-01'],
              ['اسم البرنامج', 'دورة السلامة'],
              ['مؤكد/غير مؤكد', 'مؤكد'],
              ['اسم المعهد', 'اطوار التدريب'],
              ['المسؤول', 'سعيد عبدالله'],
              ['حضوري/أونلاين', 'أونلاين'],
              ['الموقع', 'zoom'],
              ['المبلغ اليومية', '500'],
            ].map(([col, ex]) => (
              <div key={col} style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:4 }}>
                <span style={{ color:'#4F46E5', fontWeight:600 }}>{col}</span>
                <span style={{ color:'#888' }}>{ex}</span>
              </div>
            ))}
          </div>
        </div>

        {/* تصدير */}
        <div style={{ background:'#fff', borderRadius:16, padding:28, boxShadow:'0 2px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
            <div style={{ width:40, height:40, borderRadius:10, background:'#ECFDF5', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>📤</div>
            <div>
              <h2 style={{ margin:0, fontSize:16, fontWeight:700 }}>تصدير إلى Excel</h2>
              <p style={{ margin:0, fontSize:12, color:'#888' }}>تنزيل جميع الدورات كملف Excel</p>
            </div>
          </div>

          <div style={{ background:'#F8F9FC', borderRadius:12, padding:24, marginBottom:20, textAlign:'center' }}>
            <div style={{ fontSize:56, marginBottom:12 }}>📊</div>
            <div style={{ fontWeight:600, color:'#1a1a2e', marginBottom:6 }}>تصدير جدول الدورات الكامل</div>
            <div style={{ fontSize:13, color:'#888' }}>يشمل جميع الدورات مع بيانات المدفوعات والمتبقي</div>
          </div>

          <div style={{ marginBottom:20 }}>
            <div style={{ fontWeight:600, fontSize:13, marginBottom:10, color:'#555' }}>📋 الأعمدة المُصدَّرة:</div>
            {['اسم الدورة','تاريخ البدء','تاريخ الانتهاء','النوع','الموقع','المبلغ اليومي','عدد الأيام','إجمالي المبلغ','الحالة','المعهد','المبلغ المدفوع','المبلغ المتبقي'].map(c => (
              <div key={c} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color:'#666', marginBottom:4 }}>
                <span style={{ color:'#059669' }}>✓</span> {c}
              </div>
            ))}
          </div>

          <button
            onClick={handleExport}
            disabled={exporting}
            style={{
              width:'100%', padding:'12px', borderRadius:10, border:'none',
              background: exporting ? '#E5E7EB' : 'linear-gradient(135deg,#059669,#047857)',
              color: exporting ? '#9CA3AF' : '#fff',
              fontWeight:700, fontSize:15, cursor: exporting ? 'not-allowed' : 'pointer',
              fontFamily:"'Tajawal',sans-serif",
            }}
          >{exporting ? '⏳ جارٍ التصدير...' : '📤 تصدير Excel'}</button>

          <div style={{ marginTop:16, background:'#FFFBEB', borderRadius:10, padding:14 }}>
            <div style={{ fontSize:12, color:'#92400E' }}>
              💡 <strong>المزامنة الثنائية:</strong> استخدم التصدير للحصول على أحدث البيانات، ثم الاستيراد لتحديث النظام بأي تعديلات تُجريها على الملف.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
