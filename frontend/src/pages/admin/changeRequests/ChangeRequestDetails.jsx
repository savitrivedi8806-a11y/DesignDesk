import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getChangeRequest, replyToChangeRequest } from '../../../api/changeRequestApi';
import { getProject } from '../../../api/projectApi';
import { getCustomer } from '../../../api/userApi';
import { getDesigns } from '../../../api/designApi';
import { getErrorMessage } from '../../../api/axios';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

export default function ChangeRequestDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ adminReply: '', status: 'pending' });
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setData(null);
    setError('');
    setSaveError('');
    setMessage('');

    const load = async () => {
      const request = await getChangeRequest(id);
      const [project, customer, designs] = await Promise.all([
        getProject(request.projectId),
        getCustomer(request.customerId).catch(() => null),
        getDesigns(request.projectId),
      ]);
      setData({
        request,
        project,
        customer,
        design: designs.find((d) => d._id === request.designId),
      });
      setForm({ adminReply: request.adminReply || '', status: request.status });
    };

    load().catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError('');
    setMessage('');
    setSaving(true);
    try {
      const updated = await replyToChangeRequest(id, form);
      setData((current) => ({ ...current, request: updated }));
      setMessage('Reply saved.');
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { request, project, customer, design } = data;

  return (
    <>
      <div className="page-header">
        <h1>Change request</h1>
        <Link to="/admin/change-requests">Back</Link>
      </div>

      <div className="card">
        <p>
          <strong>Project:</strong>{' '}
          <Link to={`/admin/projects/${project._id}`}>{project.title}</Link>
        </p>
        <p><strong>Customer:</strong> {customer?.name || '-'}</p>
        <p>
          <strong>Design:</strong>{' '}
          {design ? <Link to={`/admin/designs/${design._id}`}>{design.title}</Link> : '-'}
        </p>
        <p>
          <strong>Status:</strong>{' '}
          <span className={`badge badge-${request.status}`}>{request.status}</span>
        </p>
        <p style={{ whiteSpace: 'pre-wrap', marginTop: '0.75rem' }}>{request.description}</p>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        {request.status === 'cancelled' ? (
          <p>The customer cancelled this request, so it can't be replied to.</p>
        ) : (
          <form className="form" onSubmit={handleSubmit}>
            <label className="field">
              Reply
              <textarea name="adminReply" value={form.adminReply} onChange={handleChange} />
            </label>

            <label className="field">
              Status
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
                <option value="done">Done</option>
              </select>
            </label>

            {saveError && <p className="error" role="alert">{saveError}</p>}
            {message && <p role="status">{message}</p>}

            <div>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save reply'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}