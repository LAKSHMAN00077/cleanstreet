import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register, loading, error } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [validationError, setValidationError] = useState(/** @type {string | null} */ (null));

  function updateField(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  function validate({ name, email, password }) {
    if (!name || name.trim().length < 2) return 'Name must be at least 2 characters';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address';
    if (!password || password.length < 8) return 'Password must be at least 8 characters';
    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const invalid = validate(form);
    setValidationError(invalid);
    if (invalid) return;
    try {
      await register(form);
      navigate('/dashboard');
    } catch {
      /* error is surfaced by context */
    }
  }

  return (
    <main className="page page-narrow">
      <h1>Create account</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="name">Name</label>
          <input id="name" required minLength={2} value={form.name} onChange={updateField('name')} />
        </div>
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={form.email}
            onChange={updateField('email')}
          />
        </div>
        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={updateField('password')}
          />
        </div>
        {validationError && (
          <p className="field-error" role="alert">
            {validationError}
          </p>
        )}
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Creating…' : 'Register'}
        </button>
      </form>
      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}
