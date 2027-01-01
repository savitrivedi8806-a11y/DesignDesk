import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getQuotation, sendQuotation } from '../../../api/quotationApi';
import { getProject } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatCurrency } from '../../../utils/formatCurrency';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function QuotationDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');

    const load = async () => {
      const quotation = await getQuotation(id);
      const project = await getProject(quotation.projectId);
      setData({ quotation, project });
    };

    load().catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const closeDialog = () => {
    setConfirming(false);
    setDialogError('');
  };

  const handleSend = async () => {
    setBusy(true);
    setDialogError('');
    try {
      const updated = await sendQuotation(id);
      setData((current) => ({ ...current, quotation: updated }));
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { quotation, project } = data;

  const columns = [
    { key: 'description', label: 'Description' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'price', label: 'Price', render: (i) => formatCurrency(i.price) },
    {
      key: 'amount',
      label: 'Amount',
      render: (i) => formatCurrency(i.quantity * i.price),
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Quotation</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/admin/quotations">Back</Link>
          {quotation.status !== 'approved' && (
            <Link to={`/admin/quotations/${id}/edit`}>Edit</Link>
          )}
          {quotation.status === 'draft' && (
            <Button onClick={() => setConfirming(true)}>Send to customer</Button>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <p>
          <strong>Project:</strong>{' '}
          <Link to={`/admin/projects/${project._id}`}>{project.title}</Link>
        </p>
        <p>
          <strong>Status:</strong>{' '}
          <span className={`badge badge-${quotation.status}`}>{quotation.status}</span>
        </p>
      </div>

      <Table columns={columns} rows={quotation.items} emptyMessage="No items." />

      <h2 style={{ marginTop: '1rem', textAlign: 'right' }}>
        Total: {formatCurrency(quotation.totalAmount)}
      </h2>

      <ConfirmDialog
        open={confirming}
        message={`Send this quotation (${formatCurrency(quotation.totalAmount)}) to the customer?`}
        confirmLabel="Send"
        variant="primary"
        busy={busy}
        error={dialogError}
        onConfirm={handleSend}
        onCancel={closeDialog}
      />
    </>
  );
}