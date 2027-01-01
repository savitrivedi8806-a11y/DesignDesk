import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createMaterial, getMaterial, updateMaterial } from '../../../api/materialApi';
import { getErrorMessage } from '../../../api/axios';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

const emptyForm = {
  name: '',
  category: '',
  unit: 'piece',
  stockQty: 0,
  costPrice: '',
  supplierName: '',
  supplierPhone: '',
};

export default function MaterialForm() {
  const { id } = useParams(); // present only when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(emptyForm);
    setLoadError('');
    setLoading(isEdit);
    if (!isEdit) return;

    getMaterial(id)
      .then((m) =>
        setForm({
          name: m.name || '',
          category: m.category || '',
          unit: m.unit || '',
          stockQty: m.stockQty ?? 0,
          costPrice: m.costPrice ?? '',
          supplierName: m.supplierName || '',
          supplierPhone: m.supplierPhone || '',
        })
      )
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isEdit) {
        await updateMaterial(id, form);
      } else {
        await createMaterial(form);
      }
      navigate('/admin/materials');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? 'Edit material' : 'Add material'}</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>

          <label className="field">
            Category
            <input name="category" value={form.category} onChange={handleChange} />
          </label>

          <label className="field">
            Unit
            <select name="unit" value={form.unit} onChange={handleChange} required>
              <option value="">Select a unit</option>
              <option value="piece">Piece</option>
              <option value="sq ft">Sq ft</option>
              <option value="litre">Litre</option>
            </select>
          </label>

          <label className="field">
            Stock quantity
            <input
              type="number"
              name="stockQty"
              min="0"
              step="any"
              value={form.stockQty}
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            Cost price per unit (₹)
            <input
              type="number"
              name="costPrice"
              min="0"
              step="any"
              value={form.costPrice}
              onChange={handleChange}
            />
          </label>

          <label className="field">
            Supplier name
            <input name="supplierName" value={form.supplierName} onChange={handleChange} />
          </label>

          <label className="field">
            Supplier phone
            <input type="tel" name="supplierPhone" value={form.supplierPhone} onChange={handleChange} />
          </label>

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/materials')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}