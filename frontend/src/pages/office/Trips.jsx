import { useEffect, useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { StatusBadge } from '../../components/ui/Badge';
import { useToast } from '../../context/ToastContext';

export default function OfficeTrips() {
  usePageHeader('Trip Log', 'All assigned, ongoing and completed trips');
  const toast = useToast();
  const [trips, setTrips] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await api.get('/trips', { params: filter ? { status: filter } : {} });
    setTrips(data.trips);
    setLoading(false);
  }
  useEffect(() => { load(); }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  async function setStatus(id, status) {
    try {
      await api.patch(`/trips/${id}/status`, { status });
      toast(status === 'completed' ? 'Trip marked complete' : 'Trip cancelled', status === 'completed' ? 'ok' : '');
      load();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not update trip', 'err');
    }
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="assigned">Assigned</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div className="panel-body" style={{ padding: 0 }}>
        {loading ? <div className="center-spinner"><div className="spinner"></div></div> : (
          <table>
            <thead><tr><th>Trip ID</th><th>Vehicle</th><th>Driver</th><th>Route</th><th>Assigned</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {trips.map((t) => (
                <tr key={t.id}>
                  <td className="idtag">{t.id}</td>
                  <td>{t.plate_no}</td>
                  <td>{t.driver_name}</td>
                  <td>{t.route_name}</td>
                  <td style={{ fontSize: 12 }}>
                    {new Date(t.assigned_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}<br />
                    <span style={{ color: 'var(--slate)' }}>{new Date(t.assigned_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                  </td>
                  <td><StatusBadge status={t.status} /></td>
                  <td>
                    {t.status !== 'completed' && t.status !== 'cancelled' && (
                      <div className="actions-row">
                        <button className="btn btn-ghost btn-sm" onClick={() => setStatus(t.id, 'cancelled')}>Cancel</button>
                        <button className="btn btn-amber btn-sm" onClick={() => setStatus(t.id, 'completed')}>Complete</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {trips.length === 0 && <tr><td colSpan={7}><div className="empty-state"><b>No trips match this filter</b></div></td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
