import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard } from '../../api/dashboardApi';
import { getErrorMessage } from '../../api/axios';
import { formatCurrency } from '../../utils/formatCurrency';
import Table from '../../components/common/Table';
import Loader from '../../components/common/Loader';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { projects, totalExpenses, pendingRequests } = data;

  // Change requests contain only projectId, so look up the title
  const projectTitle = (id) =>
    projects.find((p) => p._id === id)?.title || 'Archived project';

  const projectColumns = [
    {
      key: 'title',
      label: 'Project',
      render: (p) => <Link to={`/admin/projects/${p._id}`}>{p.title}</Link>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (p) => <span className={`badge badge-${p.status}`}>{p.status}</span>,
    },
  ];

  const requestColumns = [
    { key: 'project', label: 'Project', render: (r) => projectTitle(r.projectId) },
    { key: 'description', label: 'Request' },
    {
      key: 'action',
      label: 'Action',
      render: (r) => <Link to={`/admin/change-requests/${r._id}`}>View</Link>,
    },
  ];

  const cards = [
    { label: 'Active projects', value: projects.length },
    { label: 'Total expenses', value: formatCurrency(totalExpenses) },
    { label: 'Pending requests', value: pendingRequests.length },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      <div className="grid">
        {cards.map((card) => (
          <div className="card" key={card.label}>
            <p>{card.label}</p>
            <h2>{card.value}</h2>
          </div>
        ))}
      </div>

      <h2 style={{ margin: '1.5rem 0 0.75rem' }}>Projects</h2>
      <Table columns={projectColumns} rows={projects} emptyMessage="No projects yet." />

      <h2 style={{ margin: '1.5rem 0 0.75rem' }}>Pending change requests</h2>
      <Table
        columns={requestColumns}
        rows={pendingRequests}
        emptyMessage="No pending requests."
      />
    </>
  );
}