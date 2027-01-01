import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEnquiries, deleteEnquiry } from '../../../api/enquiryApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import { formatCurrency } from '../../../utils/formatCurrency';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function EnquiryList() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null); // enquiry being deleted
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    getEnquiries()
      .then(setEnquiries)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const closeDialog = () => {
    setSelected(null);
    setDialogError('');
  };

  const handleDelete = async () => {
    setBusy(true);
    setDialogError('');
    try {
      await deleteEnquiry(selected._id);
      setEnquiries((list) => list.filter((e) => e._id !== selected._id));
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const term = search.trim().toLowerCase();
  const filtered = enquiries.filter((e) => {
    const matchesSearch = [e.customerId?.name, e.customerId?.email, e.requirements]
      .some((v) => (v || '').toLowerCase().includes(term));
    return matchesSearch && (!status || e.status === status);
  });

  const columns = [
    { key: 'customer', label: 'Customer', render: (e) => e.customerId?.name || '-' },
    { key: 'meetingDate', label: 'Meeting date', render: (e) => formatDate(e.meetingDate) },
    { key: 'requirements', label: 'Requirements' },
    { key: 'budget', label: 'Budget', render: (e) => formatCurrency(e.budget) },
    {
      key: 'status',
      label: 'Status',
      render: (e) => <span className={`badge badge-${e.status}`}>{e.status}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (e) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to={`/admin/enquiries/${e._id}`}>View</Link>
          <Link to={`/admin/enquiries/${e._id}/edit`}>Edit</Link>
          <Button variant="danger" onClick={() => setSelected(e)}>Delete</Button>
        </div>
      ),
    },
  ];

  if (loading) return <Loader />;
  if (error) return <p className="error" role="alert">{error}</p>;

  return (
    <>
      <div className="page-header">
        <h1>Enquiries</h1>
        <Link className="btn" to="/admin/enquiries/new" style={{ color: '#fff', textDecoration: 'none' }}>
          Add enquiry
        </Link>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <input
          type="search"
          aria-label="Search enquiries"
          placeholder="Search by customer or requirements"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 360 }}
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{ maxWidth: 180 }}
        >
          <option value="">All statuses</option>
          <option value="new">New</option>
          <option value="converted">Converted</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <Table columns={columns} rows={filtered} emptyMessage="No enquiries found." />

      <ConfirmDialog
        open={Boolean(selected)}
        message={`Delete the enquiry from ${selected?.customerId?.name || 'this customer'}? This cannot be undone.`}
        confirmLabel="Delete"
        busy={busy}
        error={dialogError}
        onConfirm={handleDelete}
        onCancel={closeDialog}
      />
    </>
  );
}