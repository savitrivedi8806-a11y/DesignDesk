import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

export default function MyProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (error) return <p className="error" role="alert">{error}</p>;

  const columns = [
    {
      key: 'title',
      label: 'Project',
      render: (p) => <Link to={`/customer/projects/${p._id}`}>{p.title}</Link>,
    },
    { key: 'designerName', label: 'Designer' },
    { key: 'designerPhone', label: 'Designer phone' },
    { key: 'startDate', label: 'Start', render: (p) => formatDate(p.startDate) },
    { key: 'endDate', label: 'End', render: (p) => formatDate(p.endDate) },
    {
      key: 'status',
      label: 'Status',
      render: (p) => <span className={`badge badge-${p.status}`}>{p.status}</span>,
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>My projects</h1>
      </div>

      <Table columns={columns} rows={projects} emptyMessage="No projects yet." />
    </>
  );
}