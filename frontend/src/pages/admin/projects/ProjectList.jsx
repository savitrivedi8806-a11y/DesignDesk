import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProjects, archiveProject } from '../../../api/projectApi';
import { getCustomers } from '../../../api/userApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [selected, setSelected] = useState(null); // project being archived
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    Promise.all([getProjects(), getCustomers()])
      .then(([projectList, customerList]) => {
        setProjects(projectList);
        setCustomers(customerList);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Projects contain only customerId, so look up the name
  const customerName = (id) => customers.find((c) => c._id === id)?.name || '-';

  const closeDialog = () => {
    setSelected(null);
    setDialogError('');
  };

  const handleArchive = async () => {
    setBusy(true);
    setDialogError('');
    try {
      const updated = await archiveProject(selected._id);
      setProjects((list) => list.map((p) => (p._id === updated._id ? updated : p)));
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const term = search.trim().toLowerCase();
  const filtered = projects.filter((p) => {
    const matchesSearch = [p.title, customerName(p.customerId), p.designerName]
      .some((v) => (v || '').toLowerCase().includes(term));
    return (
      matchesSearch &&
      (!status || p.status === status) &&
      (showArchived || !p.isArchived)
    );
  });

  const columns = [
    { key: 'title', label: 'Project' },
    { key: 'customer', label: 'Customer', render: (p) => customerName(p.customerId) },
    { key: 'designerName', label: 'Designer' },
    { key: 'startDate', label: 'Start', render: (p) => formatDate(p.startDate) },
    { key: 'endDate', label: 'End', render: (p) => formatDate(p.endDate) },
    {
      key: 'status',
      label: 'Status',
      render: (p) => (
        <>
          <span className={`badge badge-${p.status}`}>{p.status}</span>{' '}
          {p.isArchived && <span className="badge">archived</span>}
        </>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (p) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to={`/admin/projects/${p._id}`}>View</Link>
          <Link to={`/admin/projects/${p._id}/edit`}>Edit</Link>
          {!p.isArchived && (
            <Button variant="danger" onClick={() => setSelected(p)}>Archive</Button>
          )}
        </div>
      ),
    },
  ];

  if (loading) return <Loader />;
  if (error) return <p className="error" role="alert">{error}</p>;

  return (
    <>
      <div className="page-header">
        <h1>Projects</h1>
        <Link className="btn" to="/admin/projects/new" style={{ color: '#fff', textDecoration: 'none' }}>
          Add project
        </Link>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
        <input
          type="search"
          aria-label="Search projects"
          placeholder="Search by project, customer or designer"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 360 }}
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{ maxWidth: 180 }}
        >
          <option value="">All statuses</option>
          <option value="planning">Planning</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            style={{ width: 'auto' }}
          />
          Show archived
        </label>
      </div>

      <Table columns={columns} rows={filtered} emptyMessage="No projects found." />

      <ConfirmDialog
        open={Boolean(selected)}
        message={`Archive "${selected?.title}"? It cannot be unarchived.`}
        confirmLabel="Archive"
        busy={busy}
        error={dialogError}
        onConfirm={handleArchive}
        onCancel={closeDialog}
      />
    </>
  );
}