import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getChangeRequest, cancelChangeRequest } from '../../../api/changeRequestApi';
import { getProject } from '../../../api/projectApi';
import { getDesigns } from '../../../api/designApi';
import { getErrorMessage } from '../../../api/axios';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function ChangeRequestDetails() {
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
      const request = await getChangeRequest(id);
      const [project, designs] = await Promise.all([
        getProject(request.projectId),
        getDesigns(request.projectId),
      ]);
      setData({
        request,
        project,
        design: designs.find((d) => d._id === request.designId),
      });
    };

    load().catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const closeDialog = () => {
    setConfirming(false);
    setDialogError('');
  };

  const handleCancel = async () => {
    setBusy(true);
    setDialogError('');
    try {
      const updated = await cancelChangeRequest(id);
      setData((current) => ({ ...current, request: updated }));
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { request, project, design } = data;
  const textStyle = { whiteSpace: 'pre-wrap' }; // keeps line breaks

  return (
    <>
      <div className="page-header">
        <h1>Change request</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/customer/change-requests">Back</Link>
          {request.status === 'pending' && (
            <>
              <Link to={`/customer/change-requests/${id}/edit`}>Edit</Link>
              <Button variant="danger" onClick={() => setConfirming(true)}>
                Cancel request
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="card">
        <p>
          <strong>Project:</strong>{' '}
          <Link to={`/customer/projects/${project._id}`}>{project.title}</Link>
        </p>
        <p>
          <strong>Design:</strong>{' '}
          {design ? <Link to={`/customer/designs/${design._id}`}>{design.title}</Link> : '-'}
        </p>
        <p>
          <strong>Status:</strong>{' '}
          <span className={`badge badge-${request.status}`}>{request.status}</span>
        </p>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h2>Your request</h2>
        <p style={textStyle}>{request.description}</p>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h2>Reply</h2>
        <p style={textStyle}>{request.adminReply || 'No reply yet.'}</p>
      </div>

      <ConfirmDialog
        open={confirming}
        message="Cancel this change request? You cannot reopen it."
        confirmLabel="Cancel request"
        busy={busy}
        error={dialogError}
        onConfirm={handleCancel}
        onCancel={closeDialog}
      />
    </>
  );
}