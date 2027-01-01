import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCustomers, updateCustomer, deactivateCustomer } from '../../../api/userApi';
import { getErrorMessage } from '../../../api/axios';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null); // customer being changed
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    getCustomers()
      .then(setCustomers)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Treat a missing isActive as active, like the backend does
  const isActive = (c) => c.isActive !== false;

  const closeDialog = () => {
    setSelected(null);
    setDialogError('');
  };

  const handleConfirm = async () => {
    setBusy(true);
    setDialogError('');
    try {
      const updated = isActive(selected)
        ? await deactivateCustomer(selected._id)
        : await updateCustomer(selected._id, { isActive: true });
      setCustomers((list) => list.map((c) => (c._id === updated._id ? updated : c)));
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const term = search.trim().toLowerCase();
  const filtered = customers.filter((c) =>
    [c.name, c.email, c.phone].some((v) => v?.toLowerCase().includes(term))
  );

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'isActive',
      label: 'Status',
      render: (c) => (
        <span className={`badge ${isActive(c) ? 'badge-approved' : 'badge-rejected'}`}>
          {isActive(c) ? 'Active' : 'Deactivated'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (c) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to={`/admin/customers/${c._id}`}>View</Link>
          <Link to={`/admin/customers/${c._id}/edit`}>Edit</Link>
          <Button
            variant={isActive(c) ? 'danger' : 'secondary'}
            onClick={() => setSelected(c)}
          >
            {isActive(c) ? 'Deactivate' : 'Reactivate'}
          </Button>
        </div>
      ),
    },
  ];

  if (loading) return <Loader />;
  if (error) return <p className="error" role="alert">{error}</p>;

  return (
    <>
      <div className="page-header">
        <h1>Customers</h1>
        <Link className="btn" to="/admin/customers/new" style={{ color: '#fff', textDecoration: 'none' }}>
          Add customer
        </Link>
      </div>

      <input
        type="search"
        aria-label="Search customers"
        placeholder="Search by name, email or phone"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ maxWidth: 360, marginBottom: '1rem' }}
      />

      <Table columns={columns} rows={filtered} emptyMessage="No customers found." />

      <ConfirmDialog
        open={Boolean(selected)}
        message={
          selected &&
          (isActive(selected)
            ? `Deactivate ${selected.name}? They will no longer be able to log in.`
            : `Reactivate ${selected.name}? They will be able to log in again.`)
        }
        confirmLabel={selected && isActive(selected) ? 'Deactivate' : 'Reactivate'}
        variant={selected && isActive(selected) ? 'danger' : 'primary'}
        busy={busy}
        error={dialogError}
        onConfirm={handleConfirm}
        onCancel={closeDialog}
      />
    </>
  );
}