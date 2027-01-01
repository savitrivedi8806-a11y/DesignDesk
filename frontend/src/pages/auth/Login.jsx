import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../api/axios';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

export default function Login() {
  const { user, loading, login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return <Loader />;

  // Already logged in (or just logged in): go to the right dashboard
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/customer'} replace />;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.email.trim(), form.password);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card">
        <h1>DesignDesk</h1>
        <p>Log in to your account</p>

        <form className="form" onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
          <label className="field">
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </label>

          <label className="field">
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </label>

          {error && <p className="error" role="alert">{error}</p>}

          <Button type="submit" disabled={busy}>
            {busy ? 'Logging in...' : 'Log in'}
          </Button>
        </form>
      </div>
    </div>
  );
}