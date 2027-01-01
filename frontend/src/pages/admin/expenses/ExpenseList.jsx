import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getExpenses, deleteExpense } from '../../../api/expenseApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import { formatCurrency } from '../../../utils/formatCurrency';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function ExpenseList() {
  const [expenses, setExpenses] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState(null); // expense being deleted
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    Promise.all([getExpenses(), getProjects()])
      .then(([expenseList, projectList]) => {
        setExpenses(expenseList);
        setProjects(projectList);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Expenses contain only projectId, so look up the title
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

  const closeDialog = () => {
    setSelected(null);
    setDialogError('');
  };

  const handleDelete = async () => {
    setBusy(true);
    setDialogError('');
    try {
      await deleteExpense(selected._id);
      setExpenses((list) => list.filter((x) => x._id !== selected._id));
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const filtered = expenses.filter(
    (x) => (!projectId || x.projectId === projectId) && (!category || x.category === category)
  );
  const total = filtered.reduce((sum, x) => sum + x.amount, 0);

  const columns = [
    { key: 'date', label: 'Date', render: (x) => formatDate(x.date) },
    { key: 'title', label: 'Expense' },
    { key: 'project', label: 'Project', render: (x) => projectTitle(x.projectId) },
    { key: 'category', label: 'Category' },
    { key: 'amount', label: 'Amount', render: (x) => formatCurrency(x.amount) },
    {
      key: 'actions',
      label: 'Actions',
      render: (x) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to={`/admin/expenses/${x._id}/edit`}>Edit</Link>
          <Button variant="danger" onClick={() => setSelected(x)}>Delete</Button>
        </div>
      ),
    },
  ];

  if (loading) return <Loader />;
  if (error) return <p className="error" role="alert">{error}</p>;

  return (
    <>
      <div className="page-header">
        <h1>Expenses</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/admin/expenses/reports">View reports</Link>
          <Link className="btn" to="/admin/expenses/new" style={{ color: '#fff', textDecoration: 'none' }}>
            Add expense
          </Link>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <select
          aria-label="Filter by project"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          style={{ maxWidth: 300 }}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>{p.title}</option>
          ))}
        </select>
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ maxWidth: 200 }}
        >
          <option value="">All categories</option>
          <option value="material">Material</option>
          <option value="labour">Labour</option>
          <option value="transport">Transport</option>
        </select>
      </div>

      <Table columns={columns} rows={filtered} emptyMessage="No expenses found." />

      <h2 style={{ marginTop: '1rem', textAlign: 'right' }}>Total: {formatCurrency(total)}</h2>

      <ConfirmDialog
        open={Boolean(selected)}
        message={`Delete "${selected?.title}" (${formatCurrency(selected?.amount)})? This cannot be undone.`}
        confirmLabel="Delete"
        busy={busy}
        error={dialogError}
        onConfirm={handleDelete}
        onCancel={closeDialog}
      />
    </>
  );
}