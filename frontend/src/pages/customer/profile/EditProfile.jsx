import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateProfile } from '../../../api/userApi';
import { getErrorMessage } from '../../../api/axios';
import { useAuth } from '../../../hooks/useAuth';
import Button from '../../../components/common/Button';

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const updated = await updateProfile(form);
      updateUser(updated); // the navbar shows the new name straight away
      navigate('/customer/profile');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Edit profile</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>

          <label className="field">
            Email (used to log in)
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            Phone
            <input type="tel" name="phone" value={form.phone} onChange={handleChange} />
          </label>

          <label className="field">
            Address
            <textarea name="address" value={form.address} onChange={handleChange} />
          </label>

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/customer/profile')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}