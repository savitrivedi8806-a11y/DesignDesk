import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProject } from '../../../api/projectApi';
import { getDesigns } from '../../../api/designApi';
import { getProjectMaterials } from '../../../api/projectMaterialApi';
import { getProgressList } from '../../../api/progressApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

const badge = (status) => (
  <span className={`badge badge-${status?.replace(/ /g, '-')}`}>{status}</span>
);

export default function ProjectDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');

    Promise.all([
      getProject(id),
      getDesigns(id),
      getProjectMaterials(id),
      getProgressList(id),
    ])
      .then(([project, designs, materials, progress]) =>
        setData({ project, designs, materials, progress })
      )
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { project, designs, materials, progress } = data;

  const designColumns = [
    {
      key: 'title',
      label: 'Design',
      render: (d) => <Link to={`/customer/designs/${d._id}`}>{d.title}</Link>,
    },
    { key: 'type', label: 'Type', render: (d) => (d.type === '3d' ? '3D view' : 'Layout') },
    { key: 'status', label: 'Status', render: (d) => badge(d.status) },
  ];

  const materialColumns = [
    { key: 'name', label: 'Material', render: (m) => m.materialId?.name || '-' },
    { key: 'category', label: 'Category', render: (m) => m.materialId?.category || '-' },
    {
      key: 'quantity',
      label: 'Quantity',
      render: (m) => `${m.quantity} ${m.materialId?.unit || ''}`,
    },
  ];

  const progressColumns = [
    { key: 'stage', label: 'Stage' },
    { key: 'date', label: 'Date', render: (p) => formatDate(p.date) },
    { key: 'status', label: 'Status', render: (p) => badge(p.status) },
  ];

  const heading = { margin: '1.5rem 0 0.75rem' };

  return (
    <>
      <div className="page-header">
        <h1>{project.title}</h1>
        <Link to="/customer/projects">Back</Link>
      </div>

      <div className="grid">
        <div className="card">
          <h2>Project</h2>
          <p>Status: {badge(project.status)}</p>
          <p>Start: {formatDate(project.startDate)}</p>
          <p>End: {formatDate(project.endDate)}</p>
          <p>Site: {project.siteAddress || '-'}</p>
        </div>

        <div className="card">
          <h2>Your designer</h2>
          <p>Name: {project.designerName || 'Not assigned yet'}</p>
          <p>Phone: {project.designerPhone || '-'}</p>
        </div>
      </div>

      <h2 style={heading}>Designs</h2>
      <Table columns={designColumns} rows={designs} emptyMessage="No designs shared yet." />

      <h2 style={heading}>Materials</h2>
      <Table columns={materialColumns} rows={materials} emptyMessage="No materials selected yet." />

      <h2 style={heading}>Progress</h2>
      <Table columns={progressColumns} rows={progress} emptyMessage="No updates yet." />
    </>
  );
}