import React from 'react';
const MAP = {
  'مجدولة':    { bg: '#EEF2FF', color: '#4F46E5' },
  'مؤكدة':     { bg: '#ECFDF5', color: '#059669' },
  'مكتملة':    { bg: '#F0FDF4', color: '#16A34A' },
  'ملغية':     { bg: '#FEF2F2', color: '#DC2626' },
  'غير مؤكدة': { bg: '#FFFBEB', color: '#D97706' },
  'مُرسَل':   { bg: '#ECFDF5', color: '#059669' },
  'فشل':       { bg: '#FEF2F2', color: '#DC2626' },
  'مُسودة':   { bg: '#F9FAFB', color: '#6B7280' },
};
export default function Badge({ status }) {
  const s = MAP[status] || { bg: '#F3F4F6', color: '#6B7280' };
  return (
    <span style={{
      background: s.bg, color: s.color,
      padding: '3px 10px', borderRadius: 20,
      fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
    }}>{status}</span>
  );
}
