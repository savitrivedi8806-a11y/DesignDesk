import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  createChangeRequest,
  editChangeRequest,
  getChangeRequest,
} from '../../../api/changeRequestApi';
import { getProjects } from '../../../api/projectApi';
import { getDesigns } from '../../../api/designApi';
import { getErrorMessage } from '../../../api/axios';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

export default function ChangeRequestForm() {
  const { id } = useParams(); // present only when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  // Filled when coming from a design page: ?projectId=...&designId=...
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    projectId: searchParams.get('projectId') || '',
    designId: searchParams.get('designId') || '',
    description: '',
  });
  const [projects, setProjects] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setLoadError('');

    Promise.all([getProjects(), isEdit ? getChangeRequest(id) : null])
      .then(([projectList, request]) => {
        setProjects(projectList);
        if (request) {
          setStatus(request.status);
          setForm({
            projectId: request.projectId,
            designId: request.designId || '',
            description: request.description || '',
          });
        }
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  // Load the designs of the selected project
  useEffect(() => {
    let cancelled = false;
    setDesigns([]);
    if (!form.projectId) return;

    getDesigns(form.projectId)
      .then((list) => !cancelled && setDesigns(list))
      .catch((err) => !cancelled && setError(getErrorMessage(err)));

    return () => {
      cancelled = true;
    };
  }, [form.projectId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      // A new project means the old design no longer applies
      ...(name === 'projectId' && { designId: '' }),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isEdit) {
        await editChangeRequest(id, form.description);
      } else {
        await createChangeRequest(form);
      }
      navigate('/customer/change-requests');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;
  if (isEdit && status !== 'pending') return <p>Only pending requests can be edited.</p>;

  const options = projects.filter((p) => !p.isArchived || p._id === form.projectId);

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? 'Edit change request' : 'New change request'}</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Project
            <select
              name="projectId"
              value={form.projectId}
              onChange={handleChange}
              disabled={isEdit}
              required
            >
              <option value="">Select a project</option>
              {options.map((p) => (
                <option key={p._id} value={p._id}>{p.title}</option>
              ))}
            </select>
          </label>

          <label className="field">
            Design (optional)
            <select
              name="designId"
              value={form.designId}
              onChange={handleChange}
              disabled={isEdit || !form.projectId}
            >
              <option value="">No specific design</option>
              {designs.map((d) => (
                <option key={d._id} value={d._id}>{d.title}</option>
              ))}
            </select>
          </label>

          <label className="field">
            What would you like changed?
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
            />
          </label>

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/customer/change-requests')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}