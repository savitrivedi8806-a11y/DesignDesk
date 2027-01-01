import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getInvoice } from '../../../api/invoiceApi';
import { getProject } from '../../../api/projectApi';
import { getCustomer } from '../../../api/userApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import { formatCurrency } from '../../../utils/formatCurrency';
import Table from '../../../components/common/Table';
import Loader from '../../../components/common/Loader';

export default function InvoiceDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');

    const load = async () => {
      const invoice = await getInvoice(id);
      const project = await getProject(invoice.projectId);
      const customer = await getCustomer(project.customerId).catch(() => null);
      setData({ invoice, project, customer });
    };

    load().catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { invoice, project, customer } = data;
  const paid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);

  const columns = [
    { key: 'date', label: 'Date', render: (p) => formatDate(p.date) },
    { key: 'method', label: 'Method' },
    { key: 'amount', label: 'Amount', render: (p) => formatCurrency(p.amount) },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Invoice {invoice.invoiceNo}</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/admin/payments">Back</Link>
          {invoice.status !== 'paid' && (
            <Link to={`/admin/payments/${id}/pay`}>Record payment</Link>
          )}
        </div>
      </div>

      <div className="card">
        <p>
          <strong>Project:</strong>{' '}
          <Link to={`/admin/projects/${project._id}`}>{project.title}</Link>
        </p>
        <p><strong>Customer:</strong> {customer?.name || '-'}</p>
        <p><strong>Due date:</strong> {formatDate(invoice.dueDate)}</p>
        <p>
          <strong>Status:</strong>{' '}
          <span className={`badge badge-${invoice.status}`}>{invoice.status}</span>
        </p>
      </div>

      <div className="grid" style={{ marginTop: '1rem' }}>
        <div className="card">
          <p>Invoice amount</p>
          <h2>{formatCurrency(invoice.amount)}</h2>
        </div>
        <div className="card">
          <p>Paid</p>
          <h2>{formatCurrency(paid)}</h2>
        </div>
        <div className="card">
          <p>Pending</p>
          <h2>{formatCurrency(invoice.amount - paid)}</h2>
        </div>
      </div>

      <h2 style={{ margin: '1.5rem 0 0.75rem' }}>Payments received</h2>
      <Table columns={columns} rows={invoice.payments} emptyMessage="No payments yet." />
    </>
  );
}