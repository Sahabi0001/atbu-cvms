import { useEffect, useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/ui/Badge';

function initials(name) {
  return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}

export default function DriverProfile() {
  usePageHeader('My Profile', 'Your registration details on file');
  const { user } = useAuth();
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await api.get(`/drivers/${user.driverId}`);
      setDriver(data.driver);
      setLoading(false);
    })();
  }, [user.driverId]);

  if (loading) return <div className="center-spinner"><div className="spinner"></div></div>;
  if (!driver) return <div className="empty-state"><b>Profile not found</b></div>;

  return (
    <div className="panel">
      <div className="panel-body">
        <div className="name-cell" style={{ marginBottom: 18 }}>
          <div className="avatar-init" style={{ width: 52, height: 52, fontSize: 18, borderRadius: 14 }}>{initials(driver.name)}</div>
          <div><b style={{ fontSize: 17 }}>{driver.name}</b><br /><span style={{ color: 'var(--slate)', fontSize: 13 }}>{driver.id}</span></div>
        </div>
        <div className="form-grid">
          <div className="field"><label>Phone</label><div style={{ padding: '10px 0' }}>{driver.phone}</div></div>
          <div className="field"><label>License No.</label><div className="mono" style={{ padding: '10px 0' }}>{driver.license_no}</div></div>
          <div className="field"><label>Status</label><div style={{ padding: '10px 0' }}><StatusBadge status={driver.status} /></div></div>
          <div className="field"><label>Registered</label><div style={{ padding: '10px 0' }}>{new Date(driver.date_registered).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div></div>
        </div>
      </div>
    </div>
  );
}
