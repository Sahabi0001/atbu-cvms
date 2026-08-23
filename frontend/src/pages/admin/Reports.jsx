import { useEffect, useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { StatusBadge } from '../../components/ui/Badge';

export default function AdminReports() {
  usePageHeader('Reports', 'Registration accuracy and system usage snapshot');
  const [summary, setSummary] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [s, t] = await Promise.all([api.get('/reports/summary'), api.get('/trips')]);
      setSummary(s.data);
      setTrips(t.data.trips);
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="center-spinner"><div className="spinner"></div></div>;

  const completionRate = summary.trips.total ? Math.round((summary.trips.completed / summary.trips.total) * 100) : 0;
  const verificationRate = summary.drivers.total ? Math.round((summary.drivers.verified / summary.drivers.total) * 100) : 0;
  const utilisation = summary.vehicles.total ? Math.round((summary.vehicles.active / summary.vehicles.total) * 100) : 0;

  return (
    <>
      <div className="stat-grid">
        <div className="stat-card accent-green"><div className="s-label">Trip Completion Rate</div><div className="s-value">{completionRate}%</div><div className="s-foot">{summary.trips.completed} of {summary.trips.total} trips completed</div></div>
        <div className="stat-card accent-navy"><div className="s-label">Driver Verification Rate</div><div className="s-value">{verificationRate}%</div><div className="s-foot">{summary.drivers.verified} of {summary.drivers.total} verified</div></div>
        <div className="stat-card accent-amber"><div className="s-label">Fleet Utilisation</div><div className="s-value">{utilisation}%</div><div className="s-foot">active vehicles on duty</div></div>
        <div className="stat-card accent-red"><div className="s-label">Routes Covered</div><div className="s-value">{summary.routes.total}</div><div className="s-foot">Gubi, Yelwa &amp; Awala corridors</div></div>
      </div>
      <div className="panel">
        <div className="panel-head"><h3>All trips</h3></div>
        <div className="panel-body" style={{ padding: 0 }}>
          <table>
            <thead><tr><th>Trip ID</th><th>Vehicle</th><th>Driver</th><th>Route</th><th>Assigned by</th><th>Status</th></tr></thead>
            <tbody>
              {trips.map((t) => (
                <tr key={t.id}>
                  <td className="idtag">{t.id}</td><td>{t.plate_no}</td><td>{t.driver_name}</td><td>{t.route_name}</td><td>{t.assigned_by}</td><td><StatusBadge status={t.status} /></td>
                </tr>
              ))}
              {trips.length === 0 && <tr><td colSpan={6}><div className="empty-state"><b>No trips logged</b></div></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
