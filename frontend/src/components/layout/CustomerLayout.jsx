import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const links = [
  { to: '/customer', label: 'Dashboard', end: true },
  { to: '/customer/profile', label: 'My Profile' },
  { to: '/customer/requirements', label: 'My Requirements' },
  { to: '/customer/projects', label: 'My Projects' },
  { to: '/customer/designs', label: 'Designs' },
  { to: '/customer/change-requests', label: 'Change Requests' },
  { to: '/customer/quotations', label: 'Quotations' },
  { to: '/customer/materials', label: 'Materials' },
  { to: '/customer/payments', label: 'Payments' },
  { to: '/customer/progress', label: 'Progress' },
  { to: '/customer/handover', label: 'Handover' },
];

export default function CustomerLayout() {
  return (
    <div className="layout">
      <Sidebar links={links} />

      <div className="main">
        <Navbar />
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}