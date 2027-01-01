import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createQuotation, getQuotation, updateQuotation } from '../../../api/quotationApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatCurrency } from '../../../utils/formatCurrency';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

// "key" is only used by React to tell the rows apart
const newItem = () => ({
  key: crypto.randomUUID(),
  description: '',
  quantity: 1,
  price: '',
});

export default function QuotationForm() {
  const { id } = useParams(); // present only when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [projectId, setProjectId] = useState('');
  const [items, setItems] = useState(() => [newItem()]);
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState('draft');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setLoadError('');
    setProjectId('');
    setItems([newItem()]);
    setStatus('draft');

    Promise.all([getProjects(), isEdit ? getQuotation(id) : null])
      .then(([projectList, quotation]) => {
        setProjects(projectList);
        if (quotation) {
          setProjectId(quotation.projectId);
          setStatus(quotation.status);
          setItems(
            quotation.items.map((item) => ({
              key: crypto.randomUUID(),
              description: item.description,
              quantity: item.quantity,
              price: item.price,
            }))
          );
        }
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const changeItem = (key, field, value) => {
    setItems((list) =>
      list.map((item) => (item.key === key ? { ...item, [field]: value } : item))
    );
  };

  const removeItem = (key) => {
    setItems((list) => list.filter((item) => item.key !== key));
  };

  // Preview only: the backend calculates the saved total
  const total = items.reduce(
    (sum, item) => sum + Number(item.quantity) * Number(item.price),
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const cleanItems = items.map(({ description, quantity, price }) => ({
      description: description.trim(),
      quantity: Number(quantity),
      price: Number(price),
    }));

    try {
      if (isEdit) {
        await updateQuotation(id, cleanItems);
      } else {
        await createQuotation({ projectId, items: cleanItems });
      }
      navigate('/admin/quotations');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;
  if (status === 'approved') return <p>Approved quotations cannot be edited.</p>;

  const options = projects.filter((p) => !p.isArchived || p._id === projectId);

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? 'Edit quotation' : 'Add quotation'}</h1>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSubmit} style={{ maxWidth: 800 }}>
          <label className="field">
            Project
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              disabled={isEdit}
              required
            >
              <option value="">Select a project</option>
              {options.map((p) => (
                <option key={p._id} value={p._id}>{p.title}</option>
              ))}
            </select>
          </label>

          <h2>Items</h2>
          {items.map((item) => (
            <div
              key={item.key}
              style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', gap: '0.75rem' }}
            >
              <label className="field" style={{ flex: '3 1 220px' }}>
                Description
                <input
                  value={item.description}
                  onChange={(e) => changeItem(item.key, 'description', e.target.value)}
                  required
                />
              </label>
              <label className="field" style={{ flex: '1 1 90px' }}>
                Quantity
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={item.quantity}
                  onChange={(e) => changeItem(item.key, 'quantity', e.target.value)}
                  required
                />
              </label>
              <label className="field" style={{ flex: '1 1 120px' }}>
                Price (₹)
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={item.price}
                  onChange={(e) => changeItem(item.key, 'price', e.target.value)}
                  required
                />
              </label>
              <Button
                variant="danger"
                onClick={() => removeItem(item.key)}
                disabled={items.length === 1}
              >
                Remove
              </Button>
            </div>
          ))}

          <div>
            <Button variant="secondary" onClick={() => setItems((list) => [...list, newItem()])}>
              Add item
            </Button>
          </div>

          <h2>Total: {formatCurrency(total)}</h2>

          {status !== 'draft' && (
            <p>Saving returns this quotation to draft, so you must send it again.</p>
          )}

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/quotations')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}