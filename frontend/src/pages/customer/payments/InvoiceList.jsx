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
  const totalPending = invoices.reduce((sum, i) => sum + i.amount - paidAmount(i), 0);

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
      key: 'action',
      label: 'Action',
      render: (i) => <Link to={`/customer/payments/${i._id}`}>View</Link>,
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Payments</h1>
        <strong>Total pending: {formatCurrency(totalPending)}</strong>
      </div>

      <Table columns={columns} rows={invoices} emptyMessage="No invoices yet." />
    </>
  );
}