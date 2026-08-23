import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { CatBadge, StatusBadge } from '../../components/ui/Badge';
import RouteLine from '../../components/ui/RouteLine';

export default function OfficeDashboard() {
  usePageHeader('Transport & Security Dashboard', 'Live view of vehicles on campus and current assignments');
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [live, setLive] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [v, d, all] = await Promise.all([api.get('/vehicles'), api.get('/drivers'), api.get('/trips')]);
      setVehicles(v.data.vehicles);
      setDrivers(d.data.drivers);
      const liveTrips = all.data.trips.filter((t) => t.status === 'assigned' || t.status === 'in_progress');
      setLive(liveTrips);
      setSummary({
        activeVehicles: v.data.vehicles.filter((x) => x.status === 'active').length,
        totalVehicles: v.data.vehicles.length,
        completedToday: all.data.trips.filter((t) => t.status === 'completed').length,
        pendingDrivers: d.data.drivers.filter((x) => x.status === 'pending').length
      });
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="center-spinner"><div className="spinner"></div></div>;

  return (
    <>
      <div className="stat-grid">
        <div className="stat-card accent-navy"><div className="s-label">Vehicles Active</div><div className="s-value">{summary.activeVehicles}</div><div className="s-foot">of {summary.totalVehicles} registered</div></div>
        <div className="stat-card accent-amber"><div className="s-label">Ongoing Tasks</div><div className="s-value">{live.length}</div><div className="s-foot">assigned or in progress</div></div>
        <div className="stat-card accent-green"><div className="s-label">Completed Today</div><div className="s-value">{summary.completedToday}</div><div className="s-foot">trips logged complete</div></div>
        <div className="stat-card accent-red"><div className="s-label">Pending Verification</div><div className="s-value">{summary.pendingDrivers}</div><div className="s-foot">drivers to check</div></div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h3>Vehicles currently on task</h3>
          <button className="btn btn-amber btn-sm" onClick={() => navigate('/office/assign')}>+ Assign new task</button>
        </div>
        <div className="panel-body">
          {live.map((t) => {
            const veh = vehicles.find((v) => v.id === t.vehicle_id);
            return (
              <div key={t.id} style={{ padding: '14px 0', borderBottom: '1px solid #F0ECE2' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                  <div><b>{t.plate_no}</b> {veh && <CatBadge category={veh.category} />} · {t.driver_name}</div>
                  <StatusBadge status={t.status} />
                </div>
                <RouteLine stops={t.route_stops} activeStopIndex={t.status === 'in_progress' ? 0 : undefined} />
              </div>
            );
          })}
          {live.length === 0 && <div className="empty-state"><div className="e-ic">🧭</div><b>No active tasks</b>Assign a trip to get started</div>}
        </div>
      </div>
    </>
  );
}
