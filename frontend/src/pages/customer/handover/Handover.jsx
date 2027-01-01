import { useEffect, useState } from 'react';
import { getHandovers, confirmHandover } from '../../../api/handoverApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

// One project's handover, with its own feedback form
function HandoverCard({ handover, project, onConfirmed }) {
  const [form, setForm] = useState({ rating: '', feedback: '' });
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // The form only opens the popup; the popup sends the answer
  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setConfirming(true);
  };

  const closeDialog = () => {
    setConfirming(false);
    setError('');
  };

  const handleConfirm = async () => {
    setBusy(true);
    setError('');
    try {
      const updated = await confirmHandover(handover._id, {
        rating: Number(form.rating),
        feedback: form.feedback,
      });
      setConfirming(false);
      onConfirmed(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const renderFeedback = () => {
    if (handover.customerConfirmed) {
      return (
        <>
          <p><strong>You confirmed this handover.</strong></p>
          <p>Rating: {handover.rating} / 5</p>
          <p style={{ whiteSpace: 'pre-wrap' }}>{handover.feedback || 'No comments.'}</p>
        </>
      );
    }

    if (project?.status !== 'completed') {
      return <p>You can confirm once the project is marked complete.</p>;
    }

    return (
      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          Rating
          <select name="rating" value={form.rating} onChange={handleChange} required>
            <option value="">Select a rating</option>
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Good</option>
            <option value="3">3 - Average</option>
            <option value="2">2 - Poor</option>
            <option value="1">1 - Very poor</option>
          </select>
        </label>

        <label className="field">
          Feedback (optional)
          <textarea name="feedback" value={form.feedback} onChange={handleChange} />
        </label>

        <div>
          <Button type="submit">Confirm handover</Button>
        </div>
      </form>
    );
  };

  return (
    <div className="card" style={{ marginBottom: '1rem' }}>
      <h2>{project?.title || 'Project'}</h2>
      <p style={{ marginBottom: '0.75rem' }}>
        Handover date: {formatDate(handover.handoverDate)}
      </p>

      <ul style={{ listStyle: 'none', marginBottom: '1rem' }}>
        {handover.checklist.map((c, index) => (
          <li key={c._id || index}>
            <span className={`badge ${c.isDone ? 'badge-done' : 'badge-pending'}`}>
              {c.isDone ? 'Done' : 'Pending'}
            </span>{' '}
            {c.item}
          </li>
        ))}
      </ul>

      {renderFeedback()}

      <ConfirmDialog
        open={confirming}
        title="Confirm handover?"
        message={`You are rating this project ${form.rating} out of 5. You cannot change it later.`}
        confirmLabel="Confirm"
        variant="primary"
        busy={busy}
        error={error}
        onConfirm={handleConfirm}
        onCancel={closeDialog}
      />
    </div>
  );
}

export default function Handover() {
  const [handovers, setHandovers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getHandovers(), getProjects()])
      .then(([handoverList, projectList]) => {
        setHandovers(handoverList);
        setProjects(projectList);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleConfirmed = (updated) => {
    setHandovers((list) => list.map((h) => (h._id === updated._id ? updated : h)));
  };

  if (loading) return <Loader />;
  if (error) return <p className="error" role="alert">{error}</p>;

  return (
    <>
      <div className="page-header">
        <h1>Handover</h1>
      </div>

      {handovers.length === 0 && <div className="card">No handover checklist yet.</div>}

      {handovers.map((h) => (
        <HandoverCard
          key={h._id}
          handover={h}
          project={projects.find((p) => p._id === h.projectId)}
          onConfirmed={handleConfirmed}
        />
      ))}
    </>
  );
}