// ============================================================
// Hook مخصص لجلب الإحصائيات المتقدمة
// ============================================================
import { useState, useEffect } from 'react';
import api from '../services/api';

export function useAnnualReport(year) {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get('/stats/annual', { params: { year } })
      .then(r  => { setData(r.data); setError(null); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [year]);

  return { data, loading, error };
}

export function useYearComparison() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stats/comparison')
      .then(r => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
}
