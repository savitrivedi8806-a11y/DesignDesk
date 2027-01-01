import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createHandover,
  getHandover,
  getHandovers,
  updateChecklist,
} from '../../../api/handoverApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

// "key" is only used by React to tell the rows apart
const newRow = (item = '', isDone = false) => ({ key: crypto.randomUUID(), item, isDone });

export default function ChecklistForm() {
  const { id } = useParams(); // present only when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [projectId, setProjectId] = useState('');
  const [rows, setRows] = useState(() => [newRow()]);
  const [projects, setProjects] = useState([]);
  const [existing, setExisting] = useState([]); // checklists already created
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setLoadError('');
    setProjectId('');
    setRows([newRow()]);
    setConfirmed(false);

    Promise.all([getProjects(), getHandovers(), isEdit ? getHandover(id) : null])
      .then(([projectList, handoverList, handover]) => {
        setProjects(projectList);
        setExisting(handoverList);
        if (handover) {
          setProjectId(handover.projectId);
          setConfirmed(handover.customerConfirmed);
          setRows(handover.checklist.map((c) => newRow(c.item, c.isDone)));
        }
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const changeRow = (key, field, value) => {
    setRows((list) => list.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const checklist = rows.map(({ item, isDone }) => ({ item: item.trim(), isDone }));

    try {
      const saved = isEdit
        ? await updateChecklist(id, checklist)
        : await createHandover({ projectId, checklist });
      navigate(`/admin/handover/${saved._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;
  if (confirmed) return <p>This handover is confirmed, so it cannot be edited.</p>;

  // One checklist per project: offer only projects without one
  const usedIds = existing.map((h) => h.projectId);
  const options = isEdit
    ? projects.filter((p) => p._id === projectId)
    : projects.filter((p) => !p.isArchived && !usedIds.includes(p._id));

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? 'Edit checklist' : 'Prepare checklist'}</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Project
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              disabled={isEdit}
              required
            >
              <option value="">Select a project</option>
              {options.map((p) => (
                <option key={p._id} value={p._id}>{p.title}</option>
              ))}
            </select>
          </label>

          <h2>Checklist items</h2>
          {rows.map((row, index) => (
            <div key={row.key} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <input
                type="checkbox"
                aria-label={`Item ${index + 1} done`}
                checked={row.isDone}
                onChange={(e) => changeRow(row.key, 'isDone', e.target.checked)}
                style={{ width: 'auto' }}
              />
              <input
                aria-label={`Item ${index + 1}`}
                placeholder="e.g. Lights and switches tested"
                value={row.item}
                onChange={(e) => changeRow(row.key, 'item', e.target.value)}
                required
              />
              <Button
                variant="danger"
                onClick={() => setRows((list) => list.filter((r) => r.key !== row.key))}
                disabled={rows.length === 1}
              >
                Remove
              </Button>
            </div>
          ))}

          <div>
            <Button variant="secondary" onClick={() => setRows((list) => [...list, newRow()])}>
              Add item
            </Button>
          </div>

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/handover')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}