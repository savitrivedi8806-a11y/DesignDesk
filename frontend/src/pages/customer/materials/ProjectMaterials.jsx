import { useEffect, useState } from 'react';
import { getProjectMaterials } from '../../../api/projectMaterialApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

export default function ProjectMaterials() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');

  useEffect(() => {
    Promise.all([getProjectMaterials(), getProjects()])
      .then(([rows, projects]) => setData({ rows, projects }))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { rows, projects } = data;

  // Each row contains only projectId, so look up the title
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

  const filtered = rows.filter((r) => !projectId || r.projectId === projectId);

  const columns = [
    { key: 'project', label: 'Project', render: (r) => projectTitle(r.projectId) },
    { key: 'name', label: 'Material', render: (r) => r.materialId?.name || '-' },
    { key: 'category', label: 'Category', render: (r) => r.materialId?.category || '-' },
    {
      key: 'quantity',
      label: 'Quantity',
      render: (r) => `${r.quantity} ${r.materialId?.unit || ''}`,
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Materials</h1>
      </div>

      <select
        aria-label="Filter by project"
        value={projectId}
        onChange={(e) => setProjectId(e.target.value)}
        style={{ maxWidth: 300, marginBottom: '1rem' }}
      >
        <option value="">All projects</option>
        {projects.map((p) => (
          <option key={p._id} value={p._id}>{p.title}</option>
        ))}
      </select>

      <Table columns={columns} rows={filtered} emptyMessage="No materials selected yet." />
    </>
  );
}