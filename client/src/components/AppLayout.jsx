import {
  CalendarDays,
  History,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Settings,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', shortLabel: 'Today', icon: LayoutDashboard },
  { to: '/medicines/new', label: 'Add Medicine', shortLabel: 'Add', icon: PlusCircle },
  { to: '/history', label: 'History', shortLabel: 'History', icon: History },
  { to: '/calendar', label: 'Adherence', shortLabel: 'Calendar', icon: CalendarDays },
  { to: '/settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'U';
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="mobile-topbar">
        <BrandLogo to="/dashboard" />
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={handleLogout}
          aria-label="Log out"
        >
          <LogOut size={16} />
          Log out
        </button>
      </header>

      <aside className="app-sidebar" aria-label="Primary navigation">
        <div>
          <BrandLogo to="/dashboard" showTagline />
          <nav className="sidebar-nav">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar" aria-hidden="true">
              {getInitials(user?.name)}
            </div>
            <div className="user-meta">
              <div className="user-meta-name">{user?.name}</div>
              <div className="user-meta-email">{user?.email}</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleLogout}
          >
            <LogOut size={15} />
            Log out
          </button>
        </div>
      </aside>

      <main className="app-main">
        <Outlet />
      </main>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {NAV_ITEMS.map(({ to, shortLabel, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} />
            <span>{shortLabel}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
