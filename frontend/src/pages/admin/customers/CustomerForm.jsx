import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createCustomer, getCustomer, updateCustomer } from '../../../api/userApi';
import { getErrorMessage } from '../../../api/axios';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

const emptyForm = { name: '', email: '', phone: '', address: '', password: '' };

export default function CustomerForm() {
  const { id } = useParams(); // present only when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  // When editing, fill the form with the saved details
  useEffect(() => {
    if (!isEdit) return;

    getCustomer(id)
      .then((c) =>
        setForm({
          name: c.name || '',
          email: c.email || '',
          phone: c.phone || '',
          address: c.address || '',
          password: '',
        })
      )
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    // The password can be set only when creating the account
    const { password, ...details } = form;

    try {
      if (isEdit) {
        await updateCustomer(id, details);
      } else {
        await createCustomer({ ...details, password });
      }
      navigate('/admin/customers');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? 'Edit customer' : 'Add customer'}</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>

          <label className="field">
            Email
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

          {!isEdit && (
            <label className="field">
              Password (at least 8 characters)
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
          )}

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/customers')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}