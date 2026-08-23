import { useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { CatBadge, StatusBadge } from '../../components/ui/Badge';
import RouteLine from '../../components/ui/RouteLine';

function initials(name) {
  return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}

export default function OfficeVerify() {
  usePageHeader('Verify Vehicle / Driver', 'Look up a vehicle by ID or plate number to confirm registration status');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [trips, setTrips] = useState([]);

  async function search(q) {
    setQuery(q);
    if (!q.trim()) { setResults(null); return; }
    setLoading(true);
    try {
      const [v, t] = await Promise.all([
        api.get('/vehicles', { params: { q } }),
        api.get('/trips', { params: { status: 'assigned' } }),
        api.get('/trips', { params: { status: 'in_progress' } })
      ]);
      setResults(v.data.vehicles);
      setTrips(t.data.trips);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="panel">
        <div className="panel-body">
          <div className="search-box" style={{ maxWidth: 460 }}>
            <span className="sic">🔎</span>
            <input value={query} onChange={(e) => search(e.target.value)} placeholder="Enter plate number, vehicle ID or driver name…" autoFocus />
          </div>
        </div>
      </div>

      {loading && <div className="center-spinner"><div className="spinner"></div></div>}

      {!loading && results && results.length === 0 && (
        <div className="panel"><div className="panel-body"><div className="empty-state"><div className="e-ic">🚫</div><b>No match found</b>This vehicle is not registered in the system</div></div></div>
      )}

      {!loading && results && results.map((v) => {
        const activeTask = trips.find((t) => t.vehicle_id === v.id && (t.status === 'assigned' || t.status === 'in_progress'));
        return (
          <div className="panel" key={v.id}>
            <div className="panel-head">
              <h3>{v.plate_no} <span className="idtag" style={{ marginLeft: 8 }}>{v.id}</span></h3>
              <StatusBadge status={v.status} />
            </div>
            <div className="panel-body">
              <div style={{ display: 'flex', gap: 26, flexWrap: 'wrap', marginBottom: 14 }}>
                <div><CatBadge category={v.category} /></div>
                <div style={{ fontSize: 13.5 }}><b>Registered:</b> {new Date(v.date_registered).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
              </div>
              <div className="panel" style={{ boxShadow: 'none', borderStyle: 'dashed' }}>
                <div className="panel-body" style={{ padding: '14px 16px' }}>
                  <div style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--slate)', fontWeight: 700, marginBottom: 8 }}>Assigned Driver</div>
                  {v.driver_name ? (
                    <>
                      <div className="name-cell" style={{ marginBottom: 6 }}>
                        <div className="avatar-init">{initials(v.driver_name)}</div>
                        <div><b>{v.driver_name}</b><br /><span style={{ fontSize: 11.5, color: 'var(--slate)' }}>{v.driver_phone}</span></div>
                      </div>
                      {v.driver_status && <StatusBadge status={v.driver_status} />}
                    </>
                  ) : <div style={{ color: 'var(--slate)', fontSize: 13.5 }}>No driver currently assigned</div>}
                </div>
              </div>
              {activeTask && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--slate)', fontWeight: 700, marginBottom: 8 }}>Current Task</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span>{activeTask.route_name}</span><StatusBadge status={activeTask.status} />
                  </div>
                  <RouteLine stops={activeTask.route_stops} />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
