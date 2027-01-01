import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProject } from '../../../api/projectApi';
import { getCustomer } from '../../../api/userApi';
import { getDesigns } from '../../../api/designApi';
import { getProjectMaterials } from '../../../api/projectMaterialApi';
import { getProgressList } from '../../../api/progressApi';
import { getExpenses } from '../../../api/expenseApi';
import { getInvoices } from '../../../api/invoiceApi';
import { getHandovers } from '../../../api/handoverApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import { formatCurrency } from '../../../utils/formatCurrency';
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

    const load = async () => {
      const project = await getProject(id);
      const [customer, designs, materials, progress, expenses, invoices, handovers] =
        await Promise.all([
          getCustomer(project.customerId).catch(() => null),
          getDesigns(id),
          getProjectMaterials(id),
          getProgressList(id),
          getExpenses(id),
          getInvoices(id),
          getHandovers(id),
        ]);
      setData({
        project, customer, designs, materials, progress, expenses, invoices,
        handover: handovers[0],
      });
    };

    load().catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { project, customer, designs, materials, progress, expenses, invoices, handover } = data;

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalInvoiced = invoices.reduce((sum, i) => sum + i.amount, 0);
  const totalReceived = invoices.reduce(
    (sum, i) => sum + i.payments.reduce((s, p) => s + p.amount, 0),
    0
  );

  const designColumns = [
    {
      key: 'title',
      label: 'Design',
      render: (d) => <Link to={`/admin/designs/${d._id}`}>{d.title}</Link>,
    },
    { key: 'type', label: 'Type' },
    { key: 'status', label: 'Status', render: (d) => badge(d.status) },
  ];

  const materialColumns = [
    { key: 'name', label: 'Material', render: (m) => m.materialId?.name || '-' },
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
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/admin/projects">Back</Link>
          <Link to={`/admin/projects/${id}/edit`}>Edit</Link>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <h2>Project</h2>
          <p>Status: {badge(project.status)} {project.isArchived && badge('archived')}</p>
          <p>Start: {formatDate(project.startDate)}</p>
          <p>End: {formatDate(project.endDate)}</p>
          <p>Site: {project.siteAddress || '-'}</p>
          {project.enquiryId && (
            <p><Link to={`/admin/enquiries/${project.enquiryId}`}>View enquiry</Link></p>
          )}
        </div>

        <div className="card">
          <h2>People</h2>
          <p>
            Customer:{' '}
            {customer ? (
              <Link to={`/admin/customers/${customer._id}`}>{customer.name}</Link>
            ) : (
              '-'
            )}
          </p>
          <p>Designer: {project.designerName || 'Not assigned'}</p>
          <p>Designer phone: {project.designerPhone || '-'}</p>
        </div>

        <div className="card">
          <h2>Money</h2>
          <p>Expenses: {formatCurrency(totalExpenses)}</p>
          <p>Invoiced: {formatCurrency(totalInvoiced)}</p>
          <p>Received: {formatCurrency(totalReceived)}</p>
          <p>Pending: {formatCurrency(totalInvoiced - totalReceived)}</p>
        </div>
      </div>

      <h2 style={heading}>Designs</h2>
      <Table columns={designColumns} rows={designs} emptyMessage="No designs yet." />

      <h2 style={heading}>Materials</h2>
      <Table columns={materialColumns} rows={materials} emptyMessage="No materials assigned." />

      <h2 style={heading}>Progress</h2>
      <Table columns={progressColumns} rows={progress} emptyMessage="No stages added." />

      <h2 style={heading}>Handover</h2>
      <div className="card">
        {handover ? (
          <Link to={`/admin/handover/${handover._id}`}>View checklist</Link>
        ) : (
          'No checklist yet.'
        )}
      </div>
    </>
  );
}