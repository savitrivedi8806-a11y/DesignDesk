import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createEnquiry, getEnquiry, updateEnquiry } from '../../../api/enquiryApi';
import { getCustomers } from '../../../api/userApi';
import { getErrorMessage } from '../../../api/axios';
import { toInputDate } from '../../../utils/formatDate';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

const emptyForm = {
  customerId: '',
  meetingDate: '',
  meetingNotes: '',
  requirements: '',
  budget: '',
  status: 'new',
};

export default function EnquiryForm() {
  const { id } = useParams(); // present only when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  // Load the customer dropdown, plus the saved enquiry when editing
  useEffect(() => {
    setLoading(true);
    setLoadError('');
    setForm(emptyForm);

    Promise.all([getCustomers(), isEdit ? getEnquiry(id) : null])
      .then(([customerList, enquiry]) => {
        setCustomers(customerList);
        if (enquiry) {
          setForm({
            customerId: enquiry.customerId || '',
            meetingDate: toInputDate(enquiry.meetingDate),
            meetingNotes: enquiry.meetingNotes || '',
            requirements: enquiry.requirements || '',
            budget: enquiry.budget ?? '',
            status: enquiry.status || 'new',
          });
        }
      })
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
    try {
      if (isEdit) {
        await updateEnquiry(id, form);
      } else {
        await createEnquiry(form);
      }
      navigate('/admin/enquiries');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;

  // Offer active customers, but keep the one already saved on this enquiry
  const options = customers.filter(
    (c) => c.isActive !== false || c._id === form.customerId
  );

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? 'Edit enquiry' : 'Add enquiry'}</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Customer
            <select name="customerId" value={form.customerId} onChange={handleChange} required>
              <option value="">Select a customer</option>
              {options.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.email})
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Meeting date
            <input type="date" name="meetingDate" value={form.meetingDate} onChange={handleChange} />
          </label>

          <label className="field">
            Meeting notes (admin only)
            <textarea name="meetingNotes" value={form.meetingNotes} onChange={handleChange} />
          </label>

          <label className="field">
            Requirements (the customer can see this)
            <textarea name="requirements" value={form.requirements} onChange={handleChange} />
          </label>

          <label className="field">
            Budget (₹)
            <input
              type="number"
              name="budget"
              min="0"
              step="any"
              value={form.budget}
              onChange={handleChange}
            />
          </label>

          <label className="field">
            Status
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="new">New</option>
              <option value="converted">Converted</option>
              <option value="closed">Closed</option>
            </select>
          </label>

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/enquiries')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}