import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDesigns, sendDesign, deleteDesign } from '../../../api/designApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function DesignList() {
  const [designs, setDesigns] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');
  const [action, setAction] = useState(null); // { type: 'send' | 'delete', design }
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    Promise.all([getDesigns(), getProjects()])
      .then(([designList, projectList]) => {
        setDesigns(designList);
        setProjects(projectList);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Designs contain only projectId, so look up the title
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

  const closeDialog = () => {
    setAction(null);
    setDialogError('');
  };

  const handleConfirm = async () => {
    const { type, design } = action;
    setBusy(true);
    setDialogError('');
    try {
      if (type === 'send') {
        const updated = await sendDesign(design._id);
        setDesigns((list) => list.map((d) => (d._id === updated._id ? updated : d)));
      } else {
        await deleteDesign(design._id);
        setDesigns((list) => list.filter((d) => d._id !== design._id));
      }
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const filtered = designs.filter(
    (d) => (!projectId || d.projectId === projectId) && (!status || d.status === status)
  );

  const columns = [
    { key: 'title', label: 'Design' },
    { key: 'project', label: 'Project', render: (d) => projectTitle(d.projectId) },
    { key: 'type', label: 'Type', render: (d) => (d.type === '3d' ? '3D view' : 'Layout') },
    {
      key: 'status',
      label: 'Status',
      render: (d) => (
        <span className={`badge badge-${d.status?.replace(/ /g, '-')}`}>{d.status}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (d) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to={`/admin/designs/${d._id}`}>View</Link>
          <Link to={`/admin/designs/${d._id}/edit`}>Edit</Link>
          {(d.status === 'draft' || d.status === 'changes requested') && (
            <Button onClick={() => setAction({ type: 'send', design: d })}>Send</Button>
          )}
          <Button variant="danger" onClick={() => setAction({ type: 'delete', design: d })}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  if (loading) return <Loader />;
  if (error) return <p className="error" role="alert">{error}</p>;

  const isSend = action?.type === 'send';

  return (
    <>
      <div className="page-header">
        <h1>Designs</h1>
        <Link className="btn" to="/admin/designs/new" style={{ color: '#fff', textDecoration: 'none' }}>
          Upload design
        </Link>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <select
          aria-label="Filter by project"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          style={{ maxWidth: 300 }}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>{p.title}</option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{ maxWidth: 220 }}
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="in review">In review</option>
          <option value="approved">Approved</option>
          <option value="changes requested">Changes requested</option>
        </select>
      </div>

      <Table columns={columns} rows={filtered} emptyMessage="No designs found." />

      <ConfirmDialog
        open={Boolean(action)}
        message={
          isSend
            ? `Send "${action?.design.title}" to the customer for review?`
            : `Delete "${action?.design.title}" and its file? This cannot be undone.`
        }
        confirmLabel={isSend ? 'Send' : 'Delete'}
        variant={isSend ? 'primary' : 'danger'}
        busy={busy}
        error={dialogError}
        onConfirm={handleConfirm}
        onCancel={closeDialog}
      />
    </>
  );
}