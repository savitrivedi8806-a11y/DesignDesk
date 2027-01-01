import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHandovers } from '../../../api/handoverApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

export default function HandoverList() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getHandovers(), getProjects()])
      .then(([handovers, projects]) => setData({ handovers, projects }))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { handovers, projects } = data;
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

  const columns = [
    { key: 'project', label: 'Project', render: (h) => projectTitle(h.projectId) },
    {
      key: 'checklist',
      label: 'Checklist',
      render: (h) => `${h.checklist.filter((c) => c.isDone).length} of ${h.checklist.length} done`,
    },
    { key: 'handoverDate', label: 'Handover date', render: (h) => formatDate(h.handoverDate) },
    {
      key: 'customerConfirmed',
      label: 'Customer',
      render: (h) => (
        <span className={`badge ${h.customerConfirmed ? 'badge-approved' : 'badge-pending'}`}>
          {h.customerConfirmed ? 'Confirmed' : 'Not confirmed'}
        </span>
      ),
    },
    { key: 'rating', label: 'Rating', render: (h) => (h.rating ? `${h.rating} / 5` : '-') },
    {
      key: 'actions',
      label: 'Actions',
      render: (h) => (
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to={`/admin/handover/${h._id}`}>View</Link>
          {!h.customerConfirmed && <Link to={`/admin/handover/${h._id}/edit`}>Edit</Link>}
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Handover</h1>
        <Link className="btn" to="/admin/handover/new" style={{ color: '#fff', textDecoration: 'none' }}>
          Prepare checklist
        </Link>
      </div>

      <Table columns={columns} rows={handovers} emptyMessage="No checklists yet." />
    </>
  );
}