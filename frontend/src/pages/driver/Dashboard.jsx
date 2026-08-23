import { useEffect, useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { useAuth } from '../../context/AuthContext';
import { CatBadge, StatusBadge } from '../../components/ui/Badge';
import RouteLine from '../../components/ui/RouteLine';
import { useToast } from '../../context/ToastContext';

export default function DriverDashboard() {
  usePageHeader('My Dashboard', 'Your vehicle status and current task');
  const { user } = useAuth();
  const toast = useToast();
  const [vehicle, setVehicle] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [completedCount, setCompletedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [v, all] = await Promise.all([
      api.get('/vehicles', { params: { q: '' } }),
      api.get('/trips')
    ]);
    const mine = v.data.vehicles.find((x) => x.driver_id === user.driverId);
    setVehicle(mine || null);
    setTasks(all.data.trips.filter((t) => t.status === 'assigned' || t.status === 'in_progress'));
    setCompletedCount(all.data.trips.filter((t) => t.status === 'completed').length);
    setLoading(false);
  }
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function updateStatus(id, status) {
    try {
      await api.patch(`/trips/${id}/status`, { status });
      toast(status === 'in_progress' ? 'Trip started' : 'Trip marked complete', 'ok');
      load();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not update trip', 'err');
    }
  }

  if (loading) return <div className="center-spinner"><div className="spinner"></div></div>;

  return (
    <>
      <div className="hero-banner">
        <div>
          <h2>Welcome back, {user.name.split(' ')[0]} 👋</h2>
          <p>{vehicle ? <>You're currently assigned to <b>{vehicle.plate_no}</b></> : 'No vehicle is currently linked to your profile — contact the Transport Office.'}</p>
        </div>
        {vehicle && <CatBadge category={vehicle.category} />}
      </div>
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <div className="stat-card accent-navy"><div className="s-label">Vehicle Status</div><div className="s-value" style={{ fontSize: 20 }}>{vehicle ? <StatusBadge status={vehicle.status} /> : '—'}</div></div>
        <div className="stat-card accent-amber"><div className="s-label">Active Tasks</div><div className="s-value">{tasks.length}</div></div>
        <div className="stat-card accent-green"><div className="s-label">Completed (all-time)</div><div className="s-value">{completedCount}</div></div>
      </div>
      <div className="panel">
        <div className="panel-head"><h3>Current task</h3></div>
        <div className="panel-body">
          {tasks.length === 0 && <div className="empty-state"><div className="e-ic">🕓</div><b>No task assigned right now</b>Check back once the Transport Office assigns you a trip</div>}
          {tasks.map((t) => (
            <div key={t.id} style={{ padding: '10px 0', borderBottom: '1px solid #F0ECE2' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><b>{t.route_name}</b><StatusBadge status={t.status} /></div>
              {t.notes && <div style={{ fontSize: 13, color: 'var(--slate)', marginBottom: 10 }}>&ldquo;{t.notes}&rdquo;</div>}
              <RouteLine stops={t.route_stops} activeStopIndex={t.status === 'in_progress' ? 0 : undefined} />
              <div className="actions-row" style={{ marginTop: 12 }}>
                {t.status === 'assigned' && <button className="btn btn-ghost btn-sm" onClick={() => updateStatus(t.id, 'in_progress')}>Start trip</button>}
                {t.status === 'in_progress' && <button className="btn btn-amber btn-sm" onClick={() => updateStatus(t.id, 'completed')}>Mark complete</button>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
