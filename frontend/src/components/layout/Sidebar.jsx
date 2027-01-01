import { NavLink } from 'react-router-dom';

export default function Sidebar({ links }) {
  return (
    <nav className="sidebar" aria-label="Main menu">
      {links.map((link) => (
        <NavLink key={link.to} to={link.to} end={link.end}>
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
} 