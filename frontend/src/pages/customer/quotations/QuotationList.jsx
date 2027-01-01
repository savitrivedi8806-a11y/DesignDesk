import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getQuotations } from '../../../api/quotationApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatCurrency } from '../../../utils/formatCurrency';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

export default function QuotationList() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    Promise.all([getQuotations(), getProjects()])
      .then(([quotations, projects]) => setData({ quotations, projects }))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { quotations, projects } = data;

  // Quotations contain only projectId, so look up the title
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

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
      key: 'action',
      label: 'Action',
      render: (q) => (
        <Link to={`/customer/quotations/${q._id}`}>
          {q.status === 'sent' ? 'Review' : 'View'}
        </Link>
      ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Quotations</h1>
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
          <option value="sent">Sent</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <Table columns={columns} rows={filtered} emptyMessage="No quotations yet." />
    </>
  );
}