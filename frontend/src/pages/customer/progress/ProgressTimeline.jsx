import { useEffect, useState } from 'react';
import { getProgressList, getProgressPhoto } from '../../../api/progressApi';
import { getProjects } from '../../../api/projectApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import Loader from '../../../components/common/Loader';

// Downloads and shows the photos of one stage
function StagePhotos({ stage }) {
  const [photos, setPhotos] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let urls = [];
    setPhotos(null);
    setFailed(false);

    Promise.all(stage.photos.map((_, index) => getProgressPhoto(stage._id, index)))
      .then((result) => {
        urls = result;
        if (cancelled) urls.forEach((url) => URL.revokeObjectURL(url));
        else setPhotos(result);
      })
      .catch(() => !cancelled && setFailed(true));

    // Free the memory when leaving the page
    return () => {
      cancelled = true;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [stage]);

  if (failed) return <p className="error">Could not load the photos.</p>;
  if (!photos) return <Loader text="Loading photos..." />;

  return (
    <div className="grid" style={{ marginTop: '0.75rem' }}>
      {photos.map((url, index) => (
        <a key={url} href={url} target="_blank" rel="noreferrer">
          <img
            src={url}
            alt={`${stage.stage} ${index + 1}`}
            style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 6 }}
          />
        </a>
      ))}
    </div>
  );
}

export default function ProgressTimeline() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [projectId, setProjectId] = useState('');

  useEffect(() => {
    Promise.all([getProgressList(), getProjects()])
      .then(([stages, projects]) => {
        setData({ stages, projects });
        setProjectId(projects[0]?._id || '');
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <Loader />;

  const { stages, projects } = data;
  // Already sorted oldest first by the backend
  const timeline = stages.filter((s) => s.projectId === projectId);

  return (
    <>
      <div className="page-header">
        <h1>Progress</h1>
      </div>

      {projects.length > 0 && (
        <select
          aria-label="Choose a project"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          style={{ maxWidth: 300, marginBottom: '1rem' }}
        >
          {projects.map((p) => (
            <option key={p._id} value={p._id}>{p.title}</option>
          ))}
        </select>
      )}

      {timeline.length === 0 && <div className="card">No progress updates yet.</div>}

      {timeline.map((s) => (
        <div
          className="card"
          key={s._id}
          style={{ marginBottom: '1rem', borderLeft: '4px solid var(--accent)' }}
        >
          <div className="page-header" style={{ marginBottom: 0 }}>
            <h2>{s.stage}</h2>
            <span className={`badge badge-${s.status}`}>{s.status}</span>
          </div>
          <p>{formatDate(s.date)}</p>
          {s.photos.length > 0 && <StagePhotos stage={s} />}
        </div>
      ))}
    </>
  );
}