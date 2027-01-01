import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getInvoices } from '../../../api/invoiceApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate, toInputDate } from '../../../utils/formatDate';
import { formatCurrency } from '../../../utils/formatCurrency';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

const paidAmount = (invoice) => invoice.payments.reduce((sum, p) => sum + p.amount, 0);

export default function InvoiceList() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    Promise.all([getInvoices(), getProjects()])
      .then(([invoices, projects]) => setData({ invoices, projects }))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { invoices, projects } = data;
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';
  const today = new Date().toLocaleDateString('en-CA'); // "YYYY-MM-DD"

  const filtered = invoices.filter(
    (i) => (!projectId || i.projectId === projectId) && (!status || i.status === status)
  );

  const columns = [
    { key: 'invoiceNo', label: 'Invoice no.' },
    { key: 'project', label: 'Project', render: (i) => projectTitle(i.projectId) },
    { key: 'amount', label: 'Amount', render: (i) => formatCurrency(i.amount) },
    { key: 'paid', label: 'Paid', render: (i) => formatCurrency(paidAmount(i)) },
    { key: 'pending', label: 'Pending', render: (i) => formatCurrency(i.amount - paidAmount(i)) },
    {
      key: 'dueDate',
      label: 'Due date',
      render: (i) => (
        <>
          {formatDate(i.dueDate)}{' '}
          {i.status !== 'paid' && toInputDate(i.dueDate) < today && (
            <span className="badge badge-unpaid">overdue</span>
          )}
        </>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (i) => <span className={`badge badge-${i.status}`}>{i.status}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (i) => (
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to={`/admin/payments/${i._id}`}>View</Link>
          {i.status !== 'paid' && (
            <Link to={`/admin/payments/${i._id}/pay`}>Record payment</Link>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Payments</h1>
        <Link className="btn" to="/admin/payments/new" style={{ color: '#fff', textDecoration: 'none' }}>
          Create invoice
        </Link>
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
          style={{ maxWidth: 200 }}
        >
          <option value="">All statuses</option>
          <option value="unpaid">Unpaid</option>
          <option value="partial">Partial</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      <Table columns={columns} rows={filtered} emptyMessage="No invoices found." />
    </>
  );
}