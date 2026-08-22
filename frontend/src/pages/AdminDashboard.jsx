import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import ReportsTable from '../components/admin/ReportsTable';

export default function AdminDashboard() {
  const [reports, setReports] = useState(/** @type {any[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/admin/reports')
      .then(({ data }) => {
        if (!cancelled) setReports(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load reports');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleStatusChange = useCallback(async (report, status) => {
    const { data } = await api.patch(`/admin/reports/${report._id}/status`, { status });
    setReports((current) => current.map((item) => (item._id === data._id ? data : item)));
  }, []);

  return (
    <main className="page">
      <h1>Admin · Reports</h1>
      {loading && <p className="empty-state">Loading…</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && <ReportsTable reports={reports} onStatusChange={handleStatusChange} />}
    </main>
  );
}
