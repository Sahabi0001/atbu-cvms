import { useEffect, useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { StatusBadge } from '../../components/ui/Badge';
import { useToast } from '../../context/ToastContext';

export default function DriverTasks() {
  usePageHeader('My Tasks', 'Full history of assigned trips');
  const toast = useToast();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await api.get('/trips'); // backend automatically scopes to this driver
    setTrips(data.trips);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function updateStatus(id, status) {
    try {
      await api.patch(`/trips/${id}/status`, { status });
      toast(status === 'in_progress' ? 'Trip started' : 'Trip marked complete', 'ok');
      load();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not update trip', 'err');
    }
  }

  return (
    <div className="panel">
      <div className="panel-body" style={{ padding: 0 }}>
        {loading ? <div className="center-spinner"><div className="spinner"></div></div> : (
          <table>
            <thead><tr><th>Trip ID</th><th>Route</th><th>Assigned</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {trips.map((t) => (
                <tr key={t.id}>
                  <td className="idtag">{t.id}</td>
                  <td>{t.route_name}</td>
                  <td style={{ fontSize: 12 }}>{new Date(t.assigned_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</td>
                  <td><StatusBadge status={t.status} /></td>
                  <td>
                    {t.status === 'assigned' && <button className="btn btn-ghost btn-sm" onClick={() => updateStatus(t.id, 'in_progress')}>Start</button>}
                    {t.status === 'in_progress' && <button className="btn btn-amber btn-sm" onClick={() => updateStatus(t.id, 'completed')}>Complete</button>}
                  </td>
                </tr>
              ))}
              {trips.length === 0 && <tr><td colSpan={5}><div className="empty-state"><b>No tasks yet</b></div></td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
