import { useState } from 'react';
import { api } from '../../lib/api';
import { logger } from '../../lib/logger';

const MIN_LENGTH = 8;

export default function PasswordUpdateModal({ open, onClose }) {
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState(
    /** @type {{ type: string, message: string } | null} */ (null)
  );
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const validationError =
    password.length > 0 && password.length < MIN_LENGTH
      ? `Password must be at least ${MIN_LENGTH} characters`
      : null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (validationError || password.length < MIN_LENGTH) {
      setStatus({ type: 'error', message: `Password must be at least ${MIN_LENGTH} characters` });
      return;
    }
    setSubmitting(true);
    setStatus(null);
    try {
      await api.patch('/auth/password', { currentPassword: password, newPassword: password });
      setStatus({ type: 'success', message: 'Password updated' });
      setPassword('');
    } catch (err) {
      const message = err.response?.data?.message || 'Could not update password';
      setStatus({ type: 'error', message });
      logger.error('password_update_failed', { status: err.response?.status });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Update password">
      <div className="modal">
        <h3>Update password</h3>
        <form onSubmit={handleSubmit}>
          <label htmlFor="new-password">New password</label>
          <input
            id="new-password"
            type="password"
            value={password}
            minLength={MIN_LENGTH}
            required
            onChange={(event) => setPassword(event.target.value)}
          />
          {validationError && <p className="field-error">{validationError}</p>}
          {status && (
            <p className={status.type === 'error' ? 'field-error' : 'field-success'}>
              {status.message}
            </p>
          )}
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
