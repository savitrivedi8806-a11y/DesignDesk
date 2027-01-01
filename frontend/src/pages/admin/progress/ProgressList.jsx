import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProgressList, getProgressPhoto } from '../../../api/progressApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import Table from '../../../components/common/Table';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import Modal from '../../../components/common/Modal';

export default function ProgressList() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null); // stage whose photos are open
  const [photos, setPhotos] = useState(null);
  const [photoError, setPhotoError] = useState('');

  useEffect(() => {
    Promise.all([getProgressList(), getProjects()])
      .then(([stages, projects]) => setData({ stages, projects }))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  // Download the photos when the popup opens
  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    let urls = [];
    setPhotos(null);
    setPhotoError('');

    Promise.all(selected.photos.map((_, index) => getProgressPhoto(selected._id, index)))
      .then((result) => {
        urls = result;
        if (cancelled) urls.forEach((url) => URL.revokeObjectURL(url));
        else setPhotos(result);
      })
      .catch(() => !cancelled && setPhotoError('Could not load the photos.'));

    // Free the memory when the popup closes
    return () => {
      cancelled = true;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selected]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { stages, projects } = data;
  const projectTitle = (id) => projects.find((p) => p._id === id)?.title || '-';

  const filtered = stages.filter(
    (s) => (!projectId || s.projectId === projectId) && (!status || s.status === status)
  );

  const columns = [
    { key: 'project', label: 'Project', render: (s) => projectTitle(s.projectId) },
    { key: 'stage', label: 'Stage' },
    { key: 'date', label: 'Date', render: (s) => formatDate(s.date) },
    {
      key: 'status',
      label: 'Status',
      render: (s) => <span className={`badge badge-${s.status}`}>{s.status}</span>,
    },
    {
      key: 'photos',
      label: 'Photos',
      render: (s) =>
        s.photos.length ? (
          <Button variant="secondary" onClick={() => setSelected(s)}>
            View ({s.photos.length})
          </Button>
        ) : (
          'None'
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (s) => <Link to={`/admin/progress/${s._id}/edit`}>Edit / Add photos</Link>,
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Progress</h1>
        <Link className="btn" to="/admin/progress/new" style={{ color: '#fff', textDecoration: 'none' }}>
          Add stage
        </Link>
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
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{ maxWidth: 200 }}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="ongoing">Ongoing</option>
          <option value="done">Done</option>
        </select>
      </div>

      <Table columns={columns} rows={filtered} emptyMessage="No stages found." />

      <Modal
        open={Boolean(selected)}
        title={selected ? `Photos: ${selected.stage}` : ''}
        onClose={() => setSelected(null)}
      >
        {photoError && <p className="error" role="alert">{photoError}</p>}
        {!photoError && !photos && <Loader text="Loading photos..." />}
        {photos?.map((url, index) => (
          <img
            key={url}
            src={url}
            alt={`${selected?.stage} ${index + 1}`}
            style={{ width: '100%', marginTop: '0.75rem' }}
          />
        ))}
        <div style={{ marginTop: '1rem' }}>
          <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
        </div>
      </Modal>
    </>
  );
}