import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getChangeRequests } from '../../../api/changeRequestApi';
import { getProjects } from '../../../api/projectApi';
import { getCustomers } from '../../../api/userApi';
import { getErrorMessage } from '../../../api/axios';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

export default function ChangeRequestList() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    Promise.all([getChangeRequests(), getProjects(), getCustomers()])
      .then(([requests, projects, customers]) =>
        setData({ requests, projects, customers })
      )
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { requests, projects, customers } = data;

  // Requests contain only ids, so look up the names
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';
  const customerName = (id) => customers.find((c) => c._id === id)?.name || '-';

  const filtered = requests.filter(
    (r) => (!projectId || r.projectId === projectId) && (!status || r.status === status)
  );

  const columns = [
    { key: 'project', label: 'Project', render: (r) => projectTitle(r.projectId) },
    { key: 'customer', label: 'Customer', render: (r) => customerName(r.customerId) },
    { key: 'description', label: 'Request' },
    { key: 'adminReply', label: 'Your reply' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <span className={`badge badge-${r.status}`}>{r.status}</span>,
    },
    {
      key: 'action',
      label: 'Action',
      render: (r) => (
        <Link to={`/admin/change-requests/${r._id}`}>
          {r.status === 'cancelled' ? 'View' : 'View / Reply'}
        </Link>
      ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Change requests</h1>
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
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="done">Done</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <Table columns={columns} rows={filtered} emptyMessage="No change requests found." />
    </>
  );
}