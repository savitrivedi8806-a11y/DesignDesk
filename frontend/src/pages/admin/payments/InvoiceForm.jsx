import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createInvoice } from '../../../api/invoiceApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function InvoiceForm() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ projectId: '', amount: '', dueDate: '' });
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // The form only opens the popup; the popup creates the invoice
  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setConfirming(true);
  };

  const closeDialog = () => {
    setConfirming(false);
    setError('');
  };

  const handleCreate = async () => {
    setBusy(true);
    setError('');
    try {
      const invoice = await createInvoice({ ...form, amount: Number(form.amount) });
      navigate(`/admin/payments/${invoice._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;

  const options = projects.filter((p) => !p.isArchived);
  const project = projects.find((p) => p._id === form.projectId);

  return (
    <>
      <div className="page-header">
        <h1>Create invoice</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Project
            <select name="projectId" value={form.projectId} onChange={handleChange} required>
              <option value="">Select a project</option>
              {options.map((p) => (
                <option key={p._id} value={p._id}>{p.title}</option>
              ))}
            </select>
          </label>

          <label className="field">
            Amount (₹)
            <input
              type="number"
              name="amount"
              min="1"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            Due date
            <input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              required
            />
          </label>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit">Create invoice</Button>
            <Button variant="secondary" onClick={() => navigate('/admin/payments')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Create this invoice?"
        message={`${formatCurrency(form.amount)} for "${project?.title}", due ${formatDate(form.dueDate)}. It cannot be edited or deleted later.`}
        confirmLabel="Create"
        variant="primary"
        busy={busy}
        error={error}
        onConfirm={handleCreate}
        onCancel={closeDialog}
      />
    </>
  );
}