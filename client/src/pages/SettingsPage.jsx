import { LogOut, ShieldCheck } from '../components/Icons.jsx';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Active account';

  return (
    <div>
      <header className="page-header">
        <div>
          <div className="page-date-kicker">Account</div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage your PillPath profile and session security.
          </p>
        </div>
      </header>

      <section className="card settings-card" aria-label="User profile">
        <div className="profile-summary">
          <div className="profile-avatar-lg" aria-hidden="true">
            {initial}
          </div>
          <div>
            <h2 style={{ fontSize: '1.45rem' }}>{user?.name}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              {user?.email}
            </p>
          </div>
        </div>

        <div className="settings-detail-list">
          <div className="settings-detail-row">
            <span className="settings-detail-label">Account Holder</span>
            <span className="settings-detail-value">{user?.name}</span>
          </div>
          <div className="settings-detail-row">
            <span className="settings-detail-label">Email Address</span>
            <span className="settings-detail-value">{user?.email}</span>
          </div>
          <div className="settings-detail-row">
            <span className="settings-detail-label">Member Since</span>
            <span className="settings-detail-value tabular">{memberSince}</span>
          </div>
        </div>

        <div className="alert-banner info" style={{ marginBottom: 22 }}>
          <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Your medication schedules are private to your account and protected with JWT
            authentication. Logging out removes your access token from this browser.
          </span>
        </div>

        <button
          type="button"
          className="btn btn-danger-outline"
          onClick={handleLogout}
        >
          <LogOut size={16} />
          Log out of PillPath
        </button>
      </section>
    </div>
  );
}
