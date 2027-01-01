import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getDesign, getDesignFile, sendDesign, deleteDesign } from '../../../api/designApi';
import { getProject } from '../../../api/projectApi';
import { getChangeRequests } from '../../../api/changeRequestApi';
import { getErrorMessage } from '../../../api/axios';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

const badge = (status) => (
  <span className={`badge badge-${status?.replace(/ /g, '-')}`}>{status}</span>
);

export default function DesignDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [file, setFile] = useState(null); // { url, type }
  const [error, setError] = useState('');
  const [fileError, setFileError] = useState('');
  const [action, setAction] = useState(''); // 'send' | 'delete'
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');

    const load = async () => {
      const design = await getDesign(id);
      const [project, requests] = await Promise.all([
        getProject(design.projectId),
        getChangeRequests(design.projectId),
      ]);
      setData({
        design,
        project,
        requests: requests.filter((r) => r.designId === id),
      });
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
    setAction('');
    setDialogError('');
  };

  const handleConfirm = async () => {
    setBusy(true);
    setDialogError('');
    try {
      if (action === 'send') {
        const updated = await sendDesign(id);
        setData((current) => ({ ...current, design: updated }));
        closeDialog();
      } else {
        await deleteDesign(id);
        navigate('/admin/designs');
      }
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

  const { design, project, requests } = data;
  const canSend = design.status === 'draft' || design.status === 'changes requested';

  const requestColumns = [
    { key: 'description', label: 'Request' },
    { key: 'status', label: 'Status', render: (r) => badge(r.status) },
    {
      key: 'action',
      label: 'Action',
      render: (r) => <Link to={`/admin/change-requests/${r._id}`}>View</Link>,
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>{design.title}</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/admin/designs">Back</Link>
          <Link to={`/admin/designs/${id}/edit`}>Edit</Link>
          {canSend && <Button onClick={() => setAction('send')}>Send for review</Button>}
          <Button variant="danger" onClick={() => setAction('delete')}>Delete</Button>
        </div>
      </div>

      <div className="card">
        <p>
          <strong>Project:</strong>{' '}
          <Link to={`/admin/projects/${project._id}`}>{project.title}</Link>
        </p>
        <p><strong>Type:</strong> {design.type === '3d' ? '3D view' : 'Layout'}</p>
        <p><strong>Status:</strong> {badge(design.status)}</p>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>{renderFile()}</div>

      <h2 style={{ margin: '1.5rem 0 0.75rem' }}>Change requests</h2>
      <Table columns={requestColumns} rows={requests} emptyMessage="No change requests." />

      <ConfirmDialog
        open={Boolean(action)}
        message={
          action === 'send'
            ? `Send "${design.title}" to the customer for review?`
            : `Delete "${design.title}" and its file? This cannot be undone.`
        }
        confirmLabel={action === 'send' ? 'Send' : 'Delete'}
        variant={action === 'send' ? 'primary' : 'danger'}
        busy={busy}
        error={dialogError}
        onConfirm={handleConfirm}
        onCancel={closeDialog}
      />
    </>
  );
}