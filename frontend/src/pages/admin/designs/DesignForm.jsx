import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createDesign, getDesign, updateDesign } from '../../../api/designApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

const emptyForm = { projectId: '', title: '', type: 'layout' };
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB, same as the backend

export default function DesignForm() {
  const { id } = useParams(); // present only when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setLoadError('');
    setForm(emptyForm);
    setFile(null);

    Promise.all([getProjects(), isEdit ? getDesign(id) : null])
      .then(([projectList, design]) => {
        setProjects(projectList);
        if (design) {
          setForm({
            projectId: design.projectId,
            title: design.title || '',
            type: design.type || 'layout',
          });
        }
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFile = (e) => {
    const chosen = e.target.files[0];
    if (chosen && chosen.size > MAX_SIZE) {
      setError('The file must be 10 MB or smaller.');
      setFile(null);
      e.target.value = '';
      return;
    }
    setError('');
    setFile(chosen || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const { projectId, title, type } = form;

    try {
      if (isEdit) {
        // The project of a design cannot be changed
        await updateDesign(id, { title, type, file });
      } else {
        await createDesign({ projectId, title, type, file });
      }
      navigate('/admin/designs');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;

  // Hide archived projects, but keep the one this design belongs to
  const options = projects.filter((p) => !p.isArchived || p._id === form.projectId);

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? 'Edit design' : 'Upload design'}</h1>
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
            Title
            <input name="title" value={form.title} onChange={handleChange} required />
          </label>

          <label className="field">
            Type
            <select name="type" value={form.type} onChange={handleChange}>
              <option value="layout">Layout</option>
              <option value="3d">3D view</option>
            </select>
          </label>

          <label className="field">
            {isEdit ? 'Replace file (optional)' : 'File'}
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={handleFile}
              required={!isEdit}
            />
          </label>

          {isEdit && (
            <p>A new file sets the design back to draft, so you must send it again.</p>
          )}

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/designs')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}