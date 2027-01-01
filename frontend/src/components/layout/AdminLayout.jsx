import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/enquiries', label: 'Enquiries' },
  { to: '/admin/projects', label: 'Projects' },
  { to: '/admin/designs', label: 'Designs' },
  { to: '/admin/change-requests', label: 'Change Requests' },
  { to: '/admin/quotations', label: 'Quotations' },
  { to: '/admin/materials', label: 'Materials' },
  { to: '/admin/expenses', label: 'Expenses' },
  { to: '/admin/payments', label: 'Payments' },
  { to: '/admin/progress', label: 'Progress' },
  { to: '/admin/handover', label: 'Handover' },
];

export default function AdminLayout() {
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