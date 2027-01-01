import { useEffect, useState } from 'react';
import { getMyRequirements } from '../../../api/enquiryApi';
import { getErrorMessage } from '../../../api/axios';
import { formatDate } from '../../../utils/formatDate';
import Loader from '../../../components/common/Loader';

export default function MyRequirements() {
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyRequirements()
      .then(setRequirements)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (error) return <p className="error" role="alert">{error}</p>;

  return (
    <>
      <div className="page-header">
        <h1>My requirements</h1>
      </div>

      {requirements.length === 0 && <div className="card">No requirements recorded yet.</div>}

      {requirements.map((r) => (
        <div className="card" key={r._id} style={{ marginBottom: '1rem' }}>
          <h2>Meeting on {formatDate(r.meetingDate)}</h2>
          <p style={{ whiteSpace: 'pre-wrap' }}>{r.requirements || 'No details added yet.'}</p>
        </div>
      ))}
    </>
  );
}