import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCustomer } from '../../../api/userApi';
import { getEnquiries } from '../../../api/enquiryApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

export default function CustomerDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');

    Promise.all([getCustomer(id), getEnquiries(), getProjects()])
      .then(([customer, enquiries, projects]) =>
        setData({
          customer,
          // In the enquiry list, customerId is an object
          enquiries: enquiries.filter((e) => e.customerId?._id === id),
          // In the project list, customerId is only the id
          projects: projects.filter((p) => p.customerId === id),
        })
      )
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { customer, enquiries, projects } = data;

  const badge = (status) => <span className={`badge badge-${status}`}>{status}</span>;

  const enquiryColumns = [
    { key: 'meetingDate', label: 'Meeting date', render: (e) => formatDate(e.meetingDate) },
    { key: 'requirements', label: 'Requirements' },
    { key: 'status', label: 'Status', render: (e) => badge(e.status) },
    {
      key: 'action',
      label: 'Action',
      render: (e) => <Link to={`/admin/enquiries/${e._id}`}>View</Link>,
    },
  ];

  const projectColumns = [
    {
      key: 'title',
      label: 'Project',
      render: (p) => <Link to={`/admin/projects/${p._id}`}>{p.title}</Link>,
    },
    { key: 'startDate', label: 'Start', render: (p) => formatDate(p.startDate) },
    { key: 'endDate', label: 'End', render: (p) => formatDate(p.endDate) },
    {
      key: 'status',
      label: 'Status',
      render: (p) => (
        <>
          {badge(p.status)} {p.isArchived && <span className="badge">archived</span>}
        </>
      ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>{customer.name}</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/admin/customers">Back</Link>
          <Link to={`/admin/customers/${id}/edit`}>Edit</Link>
        </div>
      </div>

      <div className="card">
        <p><strong>Email:</strong> {customer.email}</p>
        <p><strong>Phone:</strong> {customer.phone || '-'}</p>
        <p><strong>Address:</strong> {customer.address || '-'}</p>
        <p>
          <strong>Account:</strong>{' '}
          {customer.isActive !== false ? 'Active' : 'Deactivated'}
        </p>
      </div>

      <h2 style={{ margin: '1.5rem 0 0.75rem' }}>Enquiries</h2>
      <Table columns={enquiryColumns} rows={enquiries} emptyMessage="No enquiries yet." />

      <h2 style={{ margin: '1.5rem 0 0.75rem' }}>Projects</h2>
      <Table columns={projectColumns} rows={projects} emptyMessage="No projects yet." />
    </>
  );
}