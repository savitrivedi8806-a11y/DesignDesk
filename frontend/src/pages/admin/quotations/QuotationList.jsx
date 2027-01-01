import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getQuotations, sendQuotation } from '../../../api/quotationApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatCurrency } from '../../../utils/formatCurrency';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function QuotationList() {
  const [quotations, setQuotations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null); // quotation being sent
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    Promise.all([getQuotations(), getProjects()])
      .then(([quotationList, projectList]) => {
        setQuotations(quotationList);
        setProjects(projectList);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Quotations contain only projectId, so look up the title
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

  const closeDialog = () => {
    setSelected(null);
    setDialogError('');
  };

  const handleSend = async () => {
    setBusy(true);
    setDialogError('');
    try {
      const updated = await sendQuotation(selected._id);
      setQuotations((list) => list.map((q) => (q._id === updated._id ? updated : q)));
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const filtered = quotations.filter(
    (q) => (!projectId || q.projectId === projectId) && (!status || q.status === status)
  );

  const columns = [
    { key: 'project', label: 'Project', render: (q) => projectTitle(q.projectId) },
    { key: 'items', label: 'Items', render: (q) => q.items.length },
    { key: 'totalAmount', label: 'Total', render: (q) => formatCurrency(q.totalAmount) },
    {
      key: 'status',
      label: 'Status',
      render: (q) => <span className={`badge badge-${q.status}`}>{q.status}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (q) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to={`/admin/quotations/${q._id}`}>View</Link>
          {q.status !== 'approved' && (
            <Link to={`/admin/quotations/${q._id}/edit`}>Edit</Link>
          )}
          {q.status === 'draft' && (
            <Button onClick={() => setSelected(q)}>Send</Button>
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
        <h1>Quotations</h1>
        <Link className="btn" to="/admin/quotations/new" style={{ color: '#fff', textDecoration: 'none' }}>
          Add quotation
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
          style={{ maxWidth: 200 }}
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <Table columns={columns} rows={filtered} emptyMessage="No quotations found." />

      <ConfirmDialog
        open={Boolean(selected)}
        message={`Send this quotation for "${selected ? projectTitle(selected.projectId) : ''}" (${formatCurrency(selected?.totalAmount)}) to the customer?`}
        confirmLabel="Send"
        variant="primary"
        busy={busy}
        error={dialogError}
        onConfirm={handleSend}
        onCancel={closeDialog}
      />
    </>
  );
}