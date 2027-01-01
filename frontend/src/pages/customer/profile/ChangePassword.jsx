import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { changePassword } from '../../../api/userApi';
import { getErrorMessage } from '../../../api/axios';
import Button from '../../../components/common/Button';

const emptyForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function ChangePassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const { currentPassword, newPassword, confirmPassword } = form;

    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setForm(emptyForm);
      setMessage('Password changed.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Change password</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Current password
            <input
              type="password"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </label>

          <label className="field">
            New password (at least 8 characters)
            <input
              type="password"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>

          <label className="field">
            Confirm new password
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
          </label>

          {error && <p className="error" role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Change password'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/customer/profile')}>
              Back
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}