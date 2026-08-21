import { logger } from '../../lib/logger';

const STATUS_OPTIONS = ['pending', 'in_progress', 'resolved', 'rejected'];

export default function ReportsTable({ reports, onStatusChange }) {
  if (reports.length === 0) {
    return <p className="empty-state">No reports yet.</p>;
  }

  async function handleStatusChange(report, status) {
    try {
      await onStatusChange(report, status);
    } catch (err) {
      logger.error('report_status_change_failed', {
        reportId: report._id,
        requestedStatus: status,
        apiStatus: err.response?.status,
      });
    }
  }

  return (
    <table className="reports-table">
      <thead>
        <tr>
          <th scope="col">Title</th>
          <th scope="col">Location</th>
          <th scope="col">Reported by</th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {reports.map((report) => (
          <tr key={report._id}>
            <td>{report.title}</td>
            <td>{report.location}</td>
            <td>{report.reportedBy?.email || 'Unknown'}</td>
            <td>
              <label htmlFor={`status-${report._id}`} className="sr-only">
                Status for {report.title}
              </label>
              <select
                id={`status-${report._id}`}
                value={report.status}
                onChange={(event) => handleStatusChange(report, event.target.value)}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
