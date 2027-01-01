import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getInvoice, addPayment } from '../../../api/invoiceApi';
import { getErrorMessage } from '../../../api/axios';
import { formatCurrency } from '../../../utils/formatCurrency';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

const methods = ['Cash', 'UPI', 'Bank transfer', 'Cheque'];

export default function PaymentForm() {
  const { id } = useParams(); // the invoice id
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(null);
  const [form, setForm] = useState({ amount: '', date: '', method: 'Cash' });
  const [loadError, setLoadError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setInvoice(null);
    setLoadError('');
    getInvoice(id)
      .then(setInvoice)
      .catch((err) => setLoadError(getErrorMessage(err)));
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // The form only opens the popup; the popup saves the payment
  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setConfirming(true);
  };

  const closeDialog = () => {
    setConfirming(false);
    setError('');
  };

  const handleSave = async () => {
    setBusy(true);
    setError('');
    try {
      await addPayment(id, { ...form, amount: Number(form.amount) });
      navigate(`/admin/payments/${id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  if (loadError) return <p className="error" role="alert">{loadError}</p>;
  if (!invoice) return <Loader />;

  const paid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
  const pending = Math.round((invoice.amount - paid) * 100) / 100;
  const today = new Date().toLocaleDateString('en-CA'); // "YYYY-MM-DD"

  if (pending <= 0) {
    return (
      <div className="card">
        <p>This invoice is fully paid.</p>
        <Link to={`/admin/payments/${id}`}>View invoice</Link>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1>Record payment</h1>
        <Link to={`/admin/payments/${id}`}>Back</Link>
      </div>

      <div className="card">
        <p style={{ marginBottom: '1rem' }}>
          Invoice {invoice.invoiceNo}: <strong>{formatCurrency(pending)}</strong> pending
        </p>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Amount (₹)
            <input
              type="number"
              name="amount"
              min="1"
              max={pending}
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            Payment date (today if left empty)
            <input type="date" name="date" max={today} value={form.date} onChange={handleChange} />
          </label>

          <label className="field">
            Method
            <select name="method" value={form.method} onChange={handleChange} required>
              {methods.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit">Record payment</Button>
            <Button variant="secondary" onClick={() => navigate(`/admin/payments/${id}`)}>
              Cancel
            </Button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Record this payment?"
        message={`${formatCurrency(form.amount)} by ${form.method}. It cannot be edited or removed later.`}
        confirmLabel="Record"
        variant="primary"
        busy={busy}
        error={error}
        onConfirm={handleSave}
        onCancel={closeDialog}
      />
    </>
  );
}