import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMaterials, deleteMaterial } from '../../../api/materialApi';
import { getErrorMessage } from '../../../api/axios';
import { formatCurrency } from '../../../utils/formatCurrency';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function MaterialList() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null); // material being deleted
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    getMaterials()
      .then(setMaterials)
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
      await deleteMaterial(selected._id);
      setMaterials((list) => list.filter((m) => m._id !== selected._id));
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const term = search.trim().toLowerCase();
  const filtered = materials.filter((m) =>
    [m.name, m.category, m.supplierName].some((v) =>
      (v || '').toLowerCase().includes(term)
    )
  );

  const columns = [
    { key: 'name', label: 'Material' },
    { key: 'category', label: 'Category' },
    {
      key: 'stockQty',
      label: 'Stock',
      render: (m) => `${m.stockQty ?? 0} ${m.unit || ''}`,
    },
    { key: 'costPrice', label: 'Cost price', render: (m) => formatCurrency(m.costPrice) },
    { key: 'supplierName', label: 'Supplier' },
    { key: 'supplierPhone', label: 'Supplier phone' },
    {
      key: 'actions',
      label: 'Actions',
      render: (m) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to={`/admin/materials/${m._id}/edit`}>Edit</Link>
          <Button variant="danger" onClick={() => setSelected(m)}>Delete</Button>
        </div>
      ),
    },
  ];

  if (loading) return <Loader />;
  if (error) return <p className="error" role="alert">{error}</p>;

  return (
    <>
      <div className="page-header">
        <h1>Materials</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/admin/materials/assign">Assign to project</Link>
          <Link className="btn" to="/admin/materials/new" style={{ color: '#fff', textDecoration: 'none' }}>
            Add material
          </Link>
        </div>
      </div>

      <input
        type="search"
        aria-label="Search materials"
        placeholder="Search by name, category or supplier"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ maxWidth: 360, marginBottom: '1rem' }}
      />

      <Table columns={columns} rows={filtered} emptyMessage="No materials found." />

      <ConfirmDialog
        open={Boolean(selected)}
        message={`Delete "${selected?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        busy={busy}
        error={dialogError}
        onConfirm={handleDelete}
        onCancel={closeDialog}
      />
    </>
  );
}