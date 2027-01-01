import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createProject,
  getProject,
  updateProject,
  setDesigner,
  removeDesigner,
} from '../../../api/projectApi';
import { getCustomers } from '../../../api/userApi';
import { getEnquiries } from '../../../api/enquiryApi';
import { getErrorMessage } from '../../../api/axios';
import { toInputDate } from '../../../utils/formatDate';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

const emptyForm = {
  title: '',
  customerId: '',
  enquiryId: '',
  siteAddress: '',
  startDate: '',
  endDate: '',
  status: 'planning',
  designerName: '',
  designerPhone: '',
};

export default function ProjectForm() {
  const { id } = useParams(); // present only when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [customers, setCustomers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [saved, setSaved] = useState(null); // project as stored in the database
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setLoadError('');
    setForm(emptyForm);
    setSaved(null);

    Promise.all([getCustomers(), getEnquiries(), isEdit ? getProject(id) : null])
      .then(([customerList, enquiryList, project]) => {
        setCustomers(customerList);
        setEnquiries(enquiryList);
        if (project) {
          setSaved(project);
          setForm({
            title: project.title || '',
            customerId: project.customerId || '',
            enquiryId: project.enquiryId || '',
            siteAddress: project.siteAddress || '',
            startDate: toInputDate(project.startDate),
            endDate: toInputDate(project.endDate),
            status: project.status || 'planning',
            designerName: project.designerName || '',
            designerPhone: project.designerPhone || '',
          });
        }
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      // A new customer means the old enquiry no longer applies
      ...(name === 'customerId' && { enquiryId: '' }),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { designerName, designerPhone, ...details } = form;
    const name = designerName.trim();
    const phone = designerPhone.trim();

    if (Boolean(name) !== Boolean(phone)) {
      setError('Enter both the designer name and phone, or leave both empty.');
      return;
    }

    setSaving(true);
    try {
      // 1. Save the project
      const project = saved
        ? await updateProject(saved._id, details)
        : await createProject(details);
      // Remember it, so a retry updates it instead of creating a duplicate
      setSaved(project);

      // 2. Save the designer (a separate route)
      if (name) {
        await setDesigner(project._id, { designerName: name, designerPhone: phone });
      } else if (project.designerName) {
        await removeDesigner(project._id);
      }

      navigate('/admin/projects');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;

  const customerOptions = customers.filter(
    (c) => c.isActive !== false || c._id === form.customerId
  );
  // Only this customer's enquiries, without closed ones
  const enquiryOptions = enquiries.filter(
    (q) =>
      q.customerId?._id === form.customerId &&
      (q.status !== 'closed' || q._id === form.enquiryId)
  );

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? 'Edit project' : 'Add project'}</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Title
            <input name="title" value={form.title} onChange={handleChange} required />
          </label>

          <label className="field">
            Customer
            <select
              name="customerId"
              value={form.customerId}
              onChange={handleChange}
              disabled={Boolean(saved?.enquiryId)}
              required
            >
              <option value="">Select a customer</option>
              {customerOptions.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.email})
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Enquiry (optional)
            <select
              name="enquiryId"
              value={form.enquiryId}
              onChange={handleChange}
              disabled={!form.customerId}
            >
              <option value="">No enquiry</option>
              {enquiryOptions.map((q) => (
                <option key={q._id} value={q._id}>
                  {(q.requirements || 'Enquiry').slice(0, 50)} ({q.status})
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Site address
            <textarea name="siteAddress" value={form.siteAddress} onChange={handleChange} />
          </label>

          <label className="field">
            Start date
            <input type="date" name="startDate" value={form.startDate} onChange={handleChange} />
          </label>

          <label className="field">
            End date
            <input
              type="date"
              name="endDate"
              min={form.startDate}
              value={form.endDate}
              onChange={handleChange}
            />
          </label>

          <label className="field">
            Status
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="planning">Planning</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </label>

          <h2>Designer</h2>
          <label className="field">
            Designer name
            <input name="designerName" value={form.designerName} onChange={handleChange} />
          </label>

          <label className="field">
            Designer phone
            <input type="tel" name="designerPhone" value={form.designerPhone} onChange={handleChange} />
          </label>

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/projects')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}