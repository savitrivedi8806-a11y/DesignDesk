import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getHandover, completeHandover } from '../../../api/handoverApi';
import { getProject } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function HandoverDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');

    const load = async () => {
      const handover = await getHandover(id);
      const project = await getProject(handover.projectId);
      setData({ handover, project });
    };

    load().catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const closeDialog = () => {
    setConfirming(false);
    setDialogError('');
  };

  const handleComplete = async () => {
    setBusy(true);
    setDialogError('');
    try {
      const handover = await completeHandover(id);
      // The backend also updates the project, so fetch it again
      const project = await getProject(handover.projectId);
      setData({ handover, project });
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { handover, project } = data;
  const allDone = handover.checklist.length > 0 && handover.checklist.every((c) => c.isDone);

  const columns = [
    { key: 'item', label: 'Item' },
    {
      key: 'isDone',
      label: 'Status',
      render: (c) => (
        <span className={`badge ${c.isDone ? 'badge-done' : 'badge-pending'}`}>
          {c.isDone ? 'Done' : 'Pending'}
        </span>
      ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Handover</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/admin/handover">Back</Link>
          {!handover.customerConfirmed && <Link to={`/admin/handover/${id}/edit`}>Edit</Link>}
          {!handover.handoverDate && (
            <Button onClick={() => setConfirming(true)} disabled={!allDone}>
              Mark project complete
            </Button>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <p>
          <strong>Project:</strong>{' '}
          <Link to={`/admin/projects/${project._id}`}>{project.title}</Link>
        </p>
        <p>
          <strong>Project status:</strong>{' '}
          <span className={`badge badge-${project.status}`}>{project.status}</span>
        </p>
        <p><strong>Handover date:</strong> {formatDate(handover.handoverDate)}</p>
        {!handover.handoverDate && !allDone && (
          <p>Finish all checklist items to mark the project complete.</p>
        )}
      </div>

      <Table columns={columns} rows={handover.checklist} emptyMessage="No items." />

      <div className="card" style={{ marginTop: '1rem' }}>
        <h2>Customer feedback</h2>
        {handover.customerConfirmed ? (
          <>
            <p><strong>Rating:</strong> {handover.rating} / 5</p>
            <p style={{ whiteSpace: 'pre-wrap' }}>{handover.feedback || 'No comments.'}</p>
          </>
        ) : (
          <p>Not confirmed by the customer yet.</p>
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        message={`Mark "${project.title}" as completed? Its end date will be set to today.`}
        confirmLabel="Mark complete"
        variant="primary"
        busy={busy}
        error={dialogError}
        onConfirm={handleComplete}
        onCancel={closeDialog}
      />
    </>
  );
}