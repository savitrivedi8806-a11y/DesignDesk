import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createProgress,
  getProgress,
  updateProgress,
  addProgressPhotos,
} from '../../../api/progressApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { toInputDate } from '../../../utils/formatDate';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

const emptyForm = { projectId: '', stage: '', status: 'pending', date: '' };
const MAX_FILES = 10;
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB, same as the backend

export default function ProgressForm() {
  const { id } = useParams(); // present only when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [projects, setProjects] = useState([]);
  const [saved, setSaved] = useState(null); // stage as stored in the database
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setLoadError('');
    setForm(emptyForm);
    setFiles([]);
    setSaved(null);

    Promise.all([getProjects(), isEdit ? getProgress(id) : null])
      .then(([projectList, progress]) => {
        setProjects(projectList);
        if (progress) {
          setSaved(progress);
          setForm({
            projectId: progress.projectId,
            stage: progress.stage || '',
            status: progress.status || 'pending',
            date: toInputDate(progress.date),
          });
        }
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFiles = (e) => {
    const chosen = Array.from(e.target.files);
    if (chosen.length > MAX_FILES || chosen.some((f) => f.size > MAX_SIZE)) {
      setError('Choose up to 10 photos, each 10 MB or smaller.');
      setFiles([]);
      e.target.value = '';
      return;
    }
    setError('');
    setFiles(chosen);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const { projectId, ...details } = form;

    try {
      // 1. Save the stage
      const progress = saved
        ? await updateProgress(saved._id, details)
        : await createProgress({ projectId, ...details });
      // Remember it, so a retry doesn't create a duplicate stage
      setSaved(progress);

      // 2. Upload the photos (a separate route)
      if (files.length) await addProgressPhotos(progress._id, files);

      navigate('/admin/progress');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;

  const options = projects.filter((p) => !p.isArchived || p._id === form.projectId);

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? 'Edit stage' : 'Add stage'}</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Project
            <select
              name="projectId"
              value={form.projectId}
              onChange={handleChange}
              disabled={Boolean(saved)}
              required
            >
              <option value="">Select a project</option>
              {options.map((p) => (
                <option key={p._id} value={p._id}>{p.title}</option>
              ))}
            </select>
          </label>

          <label className="field">
            Stage (e.g. flooring, painting)
            <input name="stage" value={form.stage} onChange={handleChange} required />
          </label>

          <label className="field">
            Status
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="pending">Pending</option>
              <option value="ongoing">Ongoing</option>
              <option value="done">Done</option>
            </select>
          </label>

          <label className="field">
            Date (today if left empty)
            <input type="date" name="date" value={form.date} onChange={handleChange} />
          </label>

          <label className="field">
            Add site photos (optional)
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              multiple
              onChange={handleFiles}
            />
          </label>

          {saved?.photos?.length > 0 && <p>{saved.photos.length} photo(s) already uploaded.</p>}

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/progress')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}