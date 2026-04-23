import React from 'react';

export default function PrintButton({ title = 'تقرير', children }) {
  const handlePrint = () => {
    const win = window.open('', '_blank');
    win.document.write(`
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>${title}</title>
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: 'Tajawal', sans-serif; direction: rtl; padding: 40px; color: #1a1a2e; }
          h1 { font-size: 20px; margin-bottom: 8px; }
          .meta { color: #888; font-size: 13px; margin-bottom: 24px; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          th { background: #0F2744; color: #fff; padding: 10px 12px; text-align: right; }
          td { padding: 9px 12px; border-bottom: 1px solid #eee; }
          tr:nth-child(even) td { background: #F8F9FC; }
          .footer { margin-top: 32px; text-align: center; font-size: 12px; color: #aaa; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <h1>م. عايض آل حمران — ${title}</h1>
        <div class="meta">تاريخ الطباعة: ${new Date().toLocaleDateString('ar-SA', { year:'numeric', month:'long', day:'numeric' })}</div>
        ${document.getElementById('print-target')?.innerHTML || ''}
        <div class="footer">منصة م. عايض آل حمران للدورات التدريبية</div>
      </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 400);
  };

  return (
    <>
      <button onClick={handlePrint} style={{
        padding: '8px 16px', borderRadius: 8,
        border: '1px solid #e0e0e0', background: '#fff',
        cursor: 'pointer', fontSize: 13, display: 'flex',
        alignItems: 'center', gap: 6,
        fontFamily: "'Tajawal', sans-serif",
        transition: 'all 0.15s',
      }}
        onMouseEnter={e => { e.currentTarget.style.background = '#F3F4F6'; }}
        onMouseLeave={e => { e.currentTarget.style.background = '#fff'; }}
      >
        🖨️ طباعة
      </button>
      {/* العنصر المخفي للطباعة */}
      <div id="print-target" style={{ display: 'none' }}>{children}</div>
    </>
  );
}
