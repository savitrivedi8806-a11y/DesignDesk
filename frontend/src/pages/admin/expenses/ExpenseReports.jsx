import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getExpenseReport } from '../../../api/expenseApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatCurrency } from '../../../utils/formatCurrency';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

const categories = ['material', 'labour', 'transport'];
const labels = { material: 'Material', labour: 'Labour', transport: 'Transport' };

export default function ExpenseReports() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');

  useEffect(() => {
    Promise.all([getExpenseReport(), getProjects()])
      .then(([report, projects]) => setData({ report, projects }))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { report, projects } = data;
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

  // Turn [{ _id: { projectId, category }, total }] into one row per project
  const byProject = {};
  report.forEach(({ _id, total }) => {
    const row = (byProject[_id.projectId] ??= {
      _id: _id.projectId,
      material: 0,
      labour: 0,
      transport: 0,
      total: 0,
    });
    row[_id.category] += total;
    row.total += total;
  });

  const rows = Object.values(byProject).filter((r) => !projectId || r._id === projectId);
  const sum = (key) => rows.reduce((s, r) => s + r[key], 0);

  const columns = [
    {
      key: 'project',
      label: 'Project',
      render: (r) => <Link to={`/admin/projects/${r._id}`}>{projectTitle(r._id)}</Link>,
    },
    ...categories.map((c) => ({
      key: c,
      label: labels[c],
      render: (r) => formatCurrency(r[c]),
    })),
    { key: 'total', label: 'Total', render: (r) => <strong>{formatCurrency(r.total)}</strong> },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Expense reports</h1>
        <Link to="/admin/expenses">Back</Link>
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

      <div className="grid" style={{ marginBottom: '1rem' }}>
        {[...categories, 'total'].map((key) => (
          <div className="card" key={key}>
            <p>{labels[key] || 'Total'}</p>
            <h2>{formatCurrency(sum(key))}</h2>
          </div>
        ))}
      </div>

      <Table columns={columns} rows={rows} emptyMessage="No expenses to report." />
    </>
  );
}