import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth();

  // Wait while a saved login is being checked
  if (loading) return <div className="loader">Loading...</div>;

  // Not logged in
  if (!user) return <Navigate to="/login" replace />;

  // Wrong role: send them to their own dashboard
  if (user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/customer'} replace />;
  }

  return <Outlet />;
}