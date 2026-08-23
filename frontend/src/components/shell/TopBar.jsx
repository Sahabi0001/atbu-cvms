import Logo from './Logo';
import { useAuth } from '../../context/AuthContext';

function initials(name) {
  return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}

const ROLE_LABELS = { admin: 'Administrator', office: 'Transport & Security', driver: 'Driver' };

export default function TopBar({ onToggleSidebar, onLogout }) {
  const { user } = useAuth();
  return (
    <div className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button className="icon-btn hamburger" onClick={onToggleSidebar} aria-label="Menu">☰</button>
        <Logo dark />
      </div>
      <div className="topbar-right">
        <div className="user-chip">
          <div className="user-avatar">{initials(user?.name || '?')}</div>
          <div className="user-meta">
            <b>{user?.name}</b>
            <span>{ROLE_LABELS[user?.role] || user?.role}</span>
          </div>
        </div>
        <button className="logout-btn" onClick={onLogout}>⏻ Logout</button>
      </div>
    </div>
  );
}
