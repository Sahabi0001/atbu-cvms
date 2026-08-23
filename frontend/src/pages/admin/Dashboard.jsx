import { useEffect, useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { CatBadge, StatusBadge } from '../../components/ui/Badge';

export default function AdminDashboard() {
  usePageHeader('Admin Dashboard', 'Campus-wide overview of registered vehicles, drivers and routes');
  const [summary, setSummary] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [trips, setTrips] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [s, v, t, d] = await Promise.all([
        api.get('/reports/summary'),
        api.get('/vehicles'),
        api.get('/trips'),
        api.get('/drivers')
      ]);
      setSummary(s.data);
      setVehicles(v.data.vehicles);
      setTrips(t.data.trips);
      setDrivers(d.data.drivers);
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="center-spinner"><div className="spinner"></div></div>;

  const byCat = { shuttle_bus: 0, keke_conventional: 0, keke_solar: 0 };
  vehicles.forEach((v) => { byCat[v.category] = (byCat[v.category] || 0) + 1; });
  const needsAttention = vehicles.filter((v) => v.status !== 'active');

  return (
    <>
      <div className="stat-grid">
        <div className="stat-card accent-navy"><div className="s-label">Registered Vehicles</div><div className="s-value">{summary.vehicles.total}</div><div className="s-foot">{summary.vehicles.active} active on campus</div></div>
        <div className="stat-card accent-amber"><div className="s-label">Registered Drivers</div><div className="s-value">{summary.drivers.total}</div><div className="s-foot">{summary.drivers.pending} pending verification</div></div>
        <div className="stat-card accent-green"><div className="s-label">Live / Assigned Trips</div><div className="s-value">{summary.trips.live}</div><div className="s-foot">across {summary.routes.total} campus routes</div></div>
        <div className="stat-card accent-red"><div className="s-label">Awaiting Verification</div><div className="s-value">{summary.drivers.pending}</div><div className="s-foot">driver documents to review</div></div>
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="panel-head"><h3>Fleet composition</h3></div>
          <div className="panel-body">
            {Object.entries(byCat).map(([cat, count]) => (
              <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{ width: 120 }}><CatBadge category={cat} /></div>
                <div style={{ flex: 1, background: '#F0ECE2', height: 10, borderRadius: 6, overflow: 'hidden' }}>
                  <div style={{ width: `${vehicles.length ? (count / vehicles.length) * 100 : 0}%`, height: '100%', background: 'var(--navy)' }}></div>
                </div>
                <div className="mono" style={{ width: 24, textAlign: 'right', fontWeight: 600 }}>{count}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Recent activity</h3></div>
          <div className="panel-body">
            {trips.slice(0, 4).map((t) => (
              <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F0ECE2' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{t.plate_no} · {t.driver_name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--slate)' }}>{t.route_name}</div>
                </div>
                <StatusBadge status={t.status} />
              </div>
            ))}
            {trips.length === 0 && <div className="empty-state"><b>No activity yet</b></div>}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head"><h3>Vehicles needing attention</h3></div>
        <div className="panel-body" style={{ padding: 0 }}>
          <table>
            <thead><tr><th>Vehicle ID</th><th>Plate</th><th>Category</th><th>Status</th><th>Driver</th></tr></thead>
            <tbody>
              {needsAttention.map((v) => (
                <tr key={v.id}>
                  <td className="idtag">{v.id}</td><td>{v.plate_no}</td><td><CatBadge category={v.category} /></td><td><StatusBadge status={v.status} /></td><td>{v.driver_name || '— Unassigned —'}</td>
                </tr>
              ))}
              {needsAttention.length === 0 && (
                <tr><td colSpan={5}><div className="empty-state"><div className="e-ic">✅</div><b>All vehicles are active</b></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
