import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getChangeRequests, cancelChangeRequest } from '../../../api/changeRequestApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function ChangeRequestList() {
  const [requests, setRequests] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null); // request being cancelled
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    Promise.all([getChangeRequests(), getProjects()])
      .then(([requestList, projectList]) => {
        setRequests(requestList);
        setProjects(projectList);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Requests contain only projectId, so look up the title
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

  const closeDialog = () => {
    setSelected(null);
    setDialogError('');
  };

  const handleCancel = async () => {
    setBusy(true);
    setDialogError('');
    try {
      const updated = await cancelChangeRequest(selected._id);
      setRequests((list) => list.map((r) => (r._id === updated._id ? updated : r)));
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: 'project', label: 'Project', render: (r) => projectTitle(r.projectId) },
    { key: 'description', label: 'Request' },
    { key: 'adminReply', label: 'Reply' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <span className={`badge badge-${r.status}`}>{r.status}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to={`/customer/change-requests/${r._id}`}>View</Link>
          {r.status === 'pending' && (
            <>
              <Link to={`/customer/change-requests/${r._id}/edit`}>Edit</Link>
              <Button variant="danger" onClick={() => setSelected(r)}>Cancel</Button>
            </>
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
        <h1>Change requests</h1>
        <Link className="btn" to="/customer/change-requests/new" style={{ color: '#fff', textDecoration: 'none' }}>
          New request
        </Link>
      </div>

      <Table columns={columns} rows={requests} emptyMessage="No change requests yet." />

      <ConfirmDialog
        open={Boolean(selected)}
        message="Cancel this change request? You cannot reopen it."
        confirmLabel="Cancel request"
        busy={busy}
        error={dialogError}
        onConfirm={handleCancel}
        onCancel={closeDialog}
      />
    </>
  );
}