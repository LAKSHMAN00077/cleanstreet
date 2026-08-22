import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/dashboard/Sidebar';
import PasswordUpdateModal from '../components/dashboard/PasswordUpdateModal';
import DeleteAccountModal from '../components/dashboard/DeleteAccountModal';

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
};

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const [reports, setReports] = useState(/** @type {any[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/reports/mine')
      .then(({ data }) => {
        if (!cancelled) setReports(data);
      })
      .catch(() => {
        if (!cancelled) setReports([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const resolvedCount = reports.filter((report) => report.status === 'resolved').length;
  const openCount = reports.length - resolvedCount;

  return (
    <div className="dashboard-layout">
      <Sidebar user={user} onLogout={logout} />
      <main className="page">
        <header className="dashboard-header">
          <h1>Welcome back, {user?.name}</h1>
          <div className="dashboard-actions">
            <button type="button" className="btn-secondary" onClick={() => setShowPasswordModal(true)}>
              Change password
            </button>
            <button type="button" className="btn-danger" onClick={() => setShowDeleteModal(true)}>
              Delete account
            </button>
          </div>
        </header>

        <section className="stat-cards">
          <div className="stat-card">
            <span className="stat-value">{reports.length}</span>
            <span className="stat-label">Total reports</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{openCount}</span>
            <span className="stat-label">Open</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{resolvedCount}</span>
            <span className="stat-label">Resolved</span>
          </div>
        </section>

        <section>
          <h2>Your reports</h2>
          <Link to="/dashboard/new" className="btn-primary">
            New report
          </Link>
          {loading ? (
            <p className="empty-state">Loading reports…</p>
          ) : reports.length === 0 ? (
            <p className="empty-state">You have not reported any waste yet.</p>
          ) : (
            <ul className="report-list">
              {reports.map((report) => (
                <li key={report._id} className="report-item">
                  <div>
                    <strong>{report.title}</strong>
                    <p>{report.location}</p>
                  </div>
                  <span className={`badge badge-${report.status}`}>
                    {STATUS_LABELS[report.status] || report.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <PasswordUpdateModal open={showPasswordModal} onClose={() => setShowPasswordModal(false)} />
        <DeleteAccountModal
          open={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onDeleted={logout}
        />
      </main>
    </div>
  );
}
