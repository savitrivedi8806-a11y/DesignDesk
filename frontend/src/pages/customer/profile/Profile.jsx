import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';

export default function Profile() {
  const { user } = useAuth();

  return (
    <>
      <div className="page-header">
        <h1>My profile</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/customer/profile/password">Change password</Link>
          <Link
            className="btn"
            to="/customer/profile/edit"
            style={{ color: '#fff', textDecoration: 'none' }}
          >
            Edit profile
          </Link>
        </div>
      </div>

      <div className="card">
        <p><strong>Name:</strong> {user?.name}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Phone:</strong> {user?.phone || '-'}</p>
        <p><strong>Address:</strong> {user?.address || '-'}</p>
      </div>
    </>
  );
}