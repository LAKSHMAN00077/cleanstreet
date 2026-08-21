import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { logger } from '../../lib/logger';

export default function DeleteAccountModal({ open, onClose, onDeleted }) {
  const [confirmation, setConfirmation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  if (!open) return null;

  const isConfirmed = confirmation === 'DELETE';

  async function handleDelete() {
    if (!isConfirmed) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.delete('/users/me');
      logger.info('account_deleted');
      onDeleted?.();
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete account');
      logger.error('account_deletion_failed', { status: err.response?.status });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Delete account">
      <div className="modal modal-danger">
        <h3>Delete account</h3>
        <p>
          This permanently removes your account and every report you submitted. Type{' '}
          <strong>DELETE</strong> to confirm.
        </p>
        <input
          aria-label="Type DELETE to confirm"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          placeholder="DELETE"
        />
        {error && <p className="field-error">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger"
            disabled={!isConfirmed || submitting}
            onClick={handleDelete}
          >
            {submitting ? 'Deleting…' : 'Delete my account'}
          </button>
        </div>
      </div>
    </div>
  );
}
