import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDesigns } from '../../../api/designApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

export default function DesignList() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    Promise.all([getDesigns(), getProjects()])
      .then(([designs, projects]) => setData({ designs, projects }))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { designs, projects } = data;

  // Designs contain only projectId, so look up the title
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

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
      key: 'action',
      label: 'Action',
      render: (d) => (
        <Link to={`/customer/designs/${d._id}`}>
          {d.status === 'in review' ? 'Review' : 'View'}
        </Link>
      ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Designs</h1>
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
          <option value="in review">In review</option>
          <option value="approved">Approved</option>
          <option value="changes requested">Changes requested</option>
        </select>
      </div>

      <Table columns={columns} rows={filtered} emptyMessage="No designs shared yet." />
    </>
  );
}