import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/dashboard', label: 'My reports' },
  { to: '/dashboard/new', label: 'New report' },
];

export default function Sidebar({ user, onLogout }) {
  return (
    <aside className="sidebar" aria-label="Dashboard navigation">
      <h2 className="sidebar-title">CleanStreet</h2>
      <p className="sidebar-user">{user?.name}</p>
      <nav>
        <ul>
          {LINKS.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <button type="button" className="btn-secondary" onClick={onLogout}>
        Log out
      </button>
    </aside>
  );
}
