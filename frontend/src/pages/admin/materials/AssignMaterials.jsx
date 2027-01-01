import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProjects } from '../../../api/projectApi';
import { getMaterials } from '../../../api/materialApi';
import {
  getProjectMaterials,
  assignMaterial,
  updateProjectMaterial,
  removeProjectMaterial,
} from '../../../api/projectMaterialApi';
import { getErrorMessage } from '../../../api/axios';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function AssignMaterials() {
  const [projects, setProjects] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [projectId, setProjectId] = useState('');
  const [rows, setRows] = useState([]); // materials of the selected project
  const [form, setForm] = useState({ materialId: '', quantity: 1 });
  const [edits, setEdits] = useState({}); // changed quantities, by row id
  const [selected, setSelected] = useState(null); // row being removed
  const [loading, setLoading] = useState(true);
  const [loadingRows, setLoadingRows] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    Promise.all([getProjects(), getMaterials()])
      .then(([projectList, materialList]) => {
        setProjects(projectList);
        setMaterials(materialList);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Load the assigned materials when the project changes
  useEffect(() => {
    let cancelled = false;
    setRows([]);
    setEdits({});
    setForm({ materialId: '', quantity: 1 });
    setError('');
    if (!projectId) {
      setLoadingRows(false);
      return;
    }

    setLoadingRows(true);
    getProjectMaterials(projectId)
      .then((list) => !cancelled && setRows(list))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoadingRows(false));

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  // Reload both lists, because stock changes after every action
  const refresh = async () => {
    const [list, materialList] = await Promise.all([
      getProjectMaterials(projectId),
      getMaterials(),
    ]);
    setRows(list);
    setMaterials(materialList);
    setEdits({});
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await assignMaterial({
        projectId,
        materialId: form.materialId,
        quantity: Number(form.quantity),
      });
      setForm({ materialId: '', quantity: 1 });
      await refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = async (row) => {
    const quantity = Number(edits[row._id]);
    if (!(quantity >= 1)) {
      setError('Quantity must be at least 1.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await updateProjectMaterial(row._id, quantity);
      await refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const closeDialog = () => {
    setSelected(null);
    setDialogError('');
  };

  const handleRemove = async () => {
    setBusy(true);
    setDialogError('');
    try {
      await removeProjectMaterial(selected._id);
      await refresh();
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // Don't offer materials that are already on this project
  const assignedIds = rows.map((r) => r.materialId?._id);
  const options = materials.filter((m) => !assignedIds.includes(m._id));
  const chosen = materials.find((m) => m._id === form.materialId);

  const columns = [
    { key: 'name', label: 'Material', render: (r) => r.materialId?.name || '-' },
    {
      key: 'quantity',
      label: 'Quantity',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="number"
            min="1"
            step="any"
            aria-label={`Quantity of ${r.materialId?.name}`}
            value={edits[r._id] ?? r.quantity}
            onChange={(e) => setEdits({ ...edits, [r._id]: e.target.value })}
            style={{ width: 100 }}
          />
          <span>{r.materialId?.unit}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button
            onClick={() => handleUpdate(r)}
            disabled={busy || edits[r._id] === undefined || Number(edits[r._id]) === r.quantity}
          >
            Update
          </Button>
          <Button variant="danger" onClick={() => setSelected(r)} disabled={busy}>
            Remove
          </Button>
        </div>
      ),
    },
  ];

  if (loading) return <Loader />;

  return (
    <>
      <div className="page-header">
        <h1>Assign materials</h1>
        <Link to="/admin/materials">Back</Link>
      </div>

      <label className="field" style={{ maxWidth: 360, marginBottom: '1rem' }}>
        Project
        <select value={projectId} onChange={(e) => setProjectId(e.target.value)} disabled={busy}>
          <option value="">Select a project</option>
          {projects
            .filter((p) => !p.isArchived)
            .map((p) => (
              <option key={p._id} value={p._id}>{p.title}</option>
            ))}
        </select>
      </label>

      {error && <p className="error" role="alert" style={{ marginBottom: '1rem' }}>{error}</p>}

      {projectId && loadingRows && <Loader />}

      {projectId && !loadingRows && (
        <>
          <div className="card" style={{ marginBottom: '1rem' }}>
            <form className="form" onSubmit={handleAssign}>
              <label className="field">
                Material
                <select
                  value={form.materialId}
                  onChange={(e) => setForm({ ...form, materialId: e.target.value })}
                  required
                >
                  <option value="">Select a material</option>
                  {options.map((m) => (
                    <option key={m._id} value={m._id} disabled={!(m.stockQty >= 1)}>
                      {m.name} ({m.stockQty ?? 0} {m.unit} in stock)
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                Quantity
                <input
                  type="number"
                  min="1"
                  max={chosen?.stockQty}
                  step="any"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  required
                />
              </label>

              <div>
                <Button type="submit" disabled={busy}>
                  {busy ? 'Please wait...' : 'Assign'}
                </Button>
              </div>
            </form>
          </div>

          <Table columns={columns} rows={rows} emptyMessage="No materials assigned yet." />
        </>
      )}

      <ConfirmDialog
        open={Boolean(selected)}
        message={`Remove "${selected?.materialId?.name}" from this project? Its quantity returns to stock.`}
        confirmLabel="Remove"
        busy={busy}
        error={dialogError}
        onConfirm={handleRemove}
        onCancel={closeDialog}
      />
    </>
  );
}