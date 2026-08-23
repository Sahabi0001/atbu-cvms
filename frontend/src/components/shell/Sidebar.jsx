import { NavLink } from 'react-router-dom';

const NAV = {
  admin: [
    { sec: 'Overview', links: [{ to: '/admin/dashboard', label: 'Dashboard', ic: '📊' }] },
    { sec: 'Registry', links: [
      { to: '/admin/vehicles', label: 'Vehicles', ic: '🚐' },
      { to: '/admin/drivers', label: 'Drivers', ic: '🪪' },
      { to: '/admin/routes', label: 'Routes', ic: '🗺️' }
    ]},
    { sec: 'Insights', links: [{ to: '/admin/reports', label: 'Reports', ic: '📈' }] }
  ],
  office: [
    { sec: 'Overview', links: [{ to: '/office/dashboard', label: 'Dashboard', ic: '📊' }] },
    { sec: 'Operations', links: [
      { to: '/office/verify', label: 'Verify Vehicle', ic: '🔎' },
      { to: '/office/assign', label: 'Assign Task', ic: '📝' },
      { to: '/office/trips', label: 'Trip Log', ic: '🧾' }
    ]}
  ],
  driver: [
    { sec: 'Overview', links: [{ to: '/driver/dashboard', label: 'Dashboard', ic: '📊' }] },
    { sec: 'My Work', links: [
      { to: '/driver/tasks', label: 'My Tasks', ic: '✅' },
      { to: '/driver/vehicle', label: 'My Vehicle', ic: '🛺' },
      { to: '/driver/profile', label: 'Profile', ic: '👤' }
    ]}
  ]
};

export default function Sidebar({ role, open, onNavigate }) {
  const groups = NAV[role] || [];
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      {groups.map((g) => (
        <div key={g.sec}>
          <div className="side-section-label">{g.sec}</div>
          {g.links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              onClick={onNavigate}
            >
              <span className="ic">{l.ic}</span>{l.label}
            </NavLink>
          ))}
        </div>
      ))}
    </aside>
  );
}
