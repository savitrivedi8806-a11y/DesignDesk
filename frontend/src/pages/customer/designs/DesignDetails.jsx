import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getDesign, getDesignFile, respondToDesign } from '../../../api/designApi';
import { getProject } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function DesignDetails() {
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [file, setFile] = useState(null); // { url, type }
  const [error, setError] = useState('');
  const [fileError, setFileError] = useState('');
  const [response, setResponse] = useState(''); // 'approved' | 'changes requested'
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');

    const load = async () => {
      const design = await getDesign(id);
      const project = await getProject(design.projectId);
      setData({ design, project });
    };

    load().catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  // The file is loaded separately, so a missing file doesn't hide the details
  useEffect(() => {
    let cancelled = false;
    let objectUrl = '';
    setFile(null);
    setFileError('');

    getDesignFile(id)
      .then((result) => {
        if (result.url?.startsWith('blob:')) objectUrl = result.url;
        if (cancelled) {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          return;
        }
        setFile(result);
      })
      .catch((err) => !cancelled && setFileError(getErrorMessage(err)));

    // Free the memory when leaving the page
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  const closeDialog = () => {
    setResponse('');
    setDialogError('');
  };

  const handleRespond = async () => {
    setBusy(true);
    setDialogError('');
    try {
      const updated = await respondToDesign(id, response);
      setData((current) => ({ ...current, design: updated }));
      closeDialog();
    } catch (err) {
      setDialogError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const renderFile = () => {
    if (fileError) return <p className="error" role="alert">{fileError}</p>;
    if (!file) return <Loader text="Loading file..." />;
    if (!file.url) return <p>No file.</p>;

    return (
      <>
        {file.type.startsWith('image/') && (
          <img src={file.url} alt={data.design.title} style={{ maxWidth: '100%' }} />
        )}
        {file.type === 'application/pdf' && (
          <iframe
            src={file.url}
            title={data.design.title}
            style={{ width: '100%', height: '70vh', border: 0 }}
          />
        )}
        <p>
          <a href={file.url} target="_blank" rel="noreferrer">Open file in a new tab</a>
        </p>
      </>
    );
  };

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { design, project } = data;
  const approving = response === 'approved';

  return (
    <>
      <div className="page-header">
        <h1>{design.title}</h1>
        <Link to="/customer/designs">Back</Link>
      </div>

      <div className="card">
        <p>
          <strong>Project:</strong>{' '}
          <Link to={`/customer/projects/${project._id}`}>{project.title}</Link>
        </p>
        <p><strong>Type:</strong> {design.type === '3d' ? '3D view' : 'Layout'}</p>
        <p>
          <strong>Status:</strong>{' '}
          <span className={`badge badge-${design.status.replace(/ /g, '-')}`}>
            {design.status}
          </span>
        </p>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>{renderFile()}</div>

      <div
        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem', marginTop: '1rem' }}
      >
        {design.status === 'in review' && (
          <>
            <Button onClick={() => setResponse('approved')}>Approve</Button>
            <Button variant="secondary" onClick={() => setResponse('changes requested')}>
              Request changes
            </Button>
          </>
        )}
        {design.status === 'changes requested' && (
          <Link to={`/customer/change-requests/new?projectId=${project._id}&designId=${id}`}>
            Describe the changes you want
          </Link>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(response)}
        message={
          approving
            ? `Approve "${design.title}"? You cannot change your answer afterwards.`
            : `Request changes to "${design.title}"? You can then describe what to change.`
        }
        confirmLabel={approving ? 'Approve' : 'Request changes'}
        variant="primary"
        busy={busy}
        error={dialogError}
        onConfirm={handleRespond}
        onCancel={closeDialog}
      />
    </>
  );
}