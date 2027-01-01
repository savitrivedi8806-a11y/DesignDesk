import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createExpense, getExpense, updateExpense } from '../../../api/expenseApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { toInputDate } from '../../../utils/formatDate';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';

const emptyForm = {
  projectId: '',
  title: '',
  category: 'material',
  amount: '',
  date: '',
};

export default function ExpenseForm() {
  const { id } = useParams(); // present only when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setLoadError('');
    setForm(emptyForm);

    Promise.all([getProjects(), isEdit ? getExpense(id) : null])
      .then(([projectList, expense]) => {
        setProjects(projectList);
        if (expense) {
          setForm({
            projectId: expense.projectId || '',
            title: expense.title || '',
            category: expense.category || 'material',
            amount: expense.amount ?? '',
            date: toInputDate(expense.date),
          });
        }
      })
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
        await updateExpense(id, form);
      } else {
        await createExpense(form);
      }
      navigate('/admin/expenses');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (loadError) return <p className="error" role="alert">{loadError}</p>;

  // Hide archived projects, but keep the one this expense belongs to
  const options = projects.filter((p) => !p.isArchived || p._id === form.projectId);

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? 'Edit expense' : 'Add expense'}</h1>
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
            Title
            <input name="title" value={form.title} onChange={handleChange} required />
          </label>

          <label className="field">
            Category
            <select name="category" value={form.category} onChange={handleChange} required>
              <option value="material">Material</option>
              <option value="labour">Labour</option>
              <option value="transport">Transport</option>
            </select>
          </label>

          <label className="field">
            Amount (₹)
            <input
              type="number"
              name="amount"
              min="0"
              step="any"
              value={form.amount}
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            Date (today if left empty)
            <input type="date" name="date" value={form.date} onChange={handleChange} />
          </label>

          {error && <p className="error" role="alert">{error}</p>}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/expenses')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}