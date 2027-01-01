import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard } from '../../api/dashboardApi';
import { getErrorMessage } from '../../api/axios';
import { formatCurrency } from '../../utils/formatCurrency';
import { useAuth } from '../../hooks/useAuth';
import Table from '../../components/common/Table';
import Loader from '../../components/common/Loader';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { projects, pendingApprovals } = data;
  const { designs, quotations } = pendingApprovals;

  // Designs and quotations contain only projectId, so look up the title
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

  const projectColumns = [
    {
      key: 'title',
      label: 'Project',
      render: (p) => <Link to={`/customer/projects/${p._id}`}>{p.title}</Link>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (p) => <span className={`badge badge-${p.status}`}>{p.status}</span>,
    },
  ];

  const designColumns = [
    { key: 'title', label: 'Design' },
    { key: 'project', label: 'Project', render: (d) => projectTitle(d.projectId) },
    {
      key: 'action',
      label: 'Action',
      render: (d) => <Link to={`/customer/designs/${d._id}`}>Review</Link>,
    },
  ];

  const quotationColumns = [
    { key: 'project', label: 'Project', render: (q) => projectTitle(q.projectId) },
    { key: 'totalAmount', label: 'Total', render: (q) => formatCurrency(q.totalAmount) },
    {
      key: 'action',
      label: 'Action',
      render: (q) => <Link to={`/customer/quotations/${q._id}`}>Review</Link>,
    },
  ];

  const heading = { margin: '1.5rem 0 0.75rem' };

  return (
    <>
      <div className="page-header">
        <h1>Welcome, {user?.name}</h1>
      </div>

      <h2 style={{ marginBottom: '0.75rem' }}>My projects</h2>
      <Table columns={projectColumns} rows={projects} emptyMessage="No projects yet." />

      <h2 style={heading}>Designs waiting for your review</h2>
      <Table columns={designColumns} rows={designs} emptyMessage="No designs to review." />

      <h2 style={heading}>Quotations waiting for your approval</h2>
      <Table
        columns={quotationColumns}
        rows={quotations}
        emptyMessage="No quotations to approve."
      />
    </>
  );
}