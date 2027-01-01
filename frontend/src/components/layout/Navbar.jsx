import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Button from '../common/Button';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="navbar">
      <strong>DesignDesk</strong>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span>
          {user?.name} ({user?.role === 'admin' ? 'Admin' : 'Customer'})
        </span>
        <Button variant="secondary" onClick={handleLogout}>
          Logout
        </Button>
      </div>
    </header>
  );
}