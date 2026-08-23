import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { CATS } from '../../components/ui/Badge';
import { useToast } from '../../context/ToastContext';

export default function OfficeAssign() {
  usePageHeader('Assign Task / Trip', 'Send a registered vehicle and driver on a campus route');
  const toast = useToast();
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [verifiedDrivers, setVerifiedDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [vehicleId, setVehicleId] = useState('');
  const [driverId, setDriverId] = useState('');
  const [routeId, setRouteId] = useState('');
  const [assignedBy, setAssignedBy] = useState('Transport Office');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    (async () => {
      const [v, d, r] = await Promise.all([
        api.get('/vehicles', { params: { status: 'active' } }),
        api.get('/drivers', { params: { status: 'verified' } }),
        api.get('/routes')
      ]);
      setVehicles(v.data.vehicles);
      setVerifiedDrivers(d.data.drivers);
      setRoutes(r.data.routes);
      setLoading(false);
    })();
  }, []);

  function handleVehicleChange(id) {
    setVehicleId(id);
    const v = vehicles.find((x) => x.id === id);
    if (v && v.driver_id) setDriverId(v.driver_id);
  }

  async function submit(e) {
    e.preventDefault();
    if (!vehicleId || !driverId || !routeId) {
      toast('Please select a vehicle, driver and route', 'err');
      return;
    }
    setSaving(true);
    try {
      await api.post('/trips', { vehicleId, driverId, routeId, assignedBy, notes });
      toast('Task assigned', 'ok');
      navigate('/office/trips');
    } catch (err) {
      toast(err.response?.data?.message || 'Could not assign task', 'err');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="center-spinner"><div className="spinner"></div></div>;

  return (
    <div className="panel">
      <div className="panel-body">
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="field full">
              <label>Vehicle</label>
              <select required value={vehicleId} onChange={(e) => handleVehicleChange(e.target.value)}>
                <option value="">Select a vehicle…</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.plate_no} — {CATS[v.category]}{v.driver_name ? ` · ${v.driver_name}` : ' (no driver set)'}
                  </option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label>Driver</label>
              <select required value={driverId} onChange={(e) => setDriverId(e.target.value)}>
                <option value="">Select a driver…</option>
                {verifiedDrivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="field full">
              <label>Route</label>
              <select required value={routeId} onChange={(e) => setRouteId(e.target.value)}>
                <option value="">Select a route…</option>
                {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="field full">
              <label>Assigned by</label>
              <select value={assignedBy} onChange={(e) => setAssignedBy(e.target.value)}>
                <option>Transport Office</option>
                <option>Security Unit</option>
              </select>
            </div>
            <div className="field full">
              <label>Notes (optional)</label>
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Priority pickup at Faculty of Computing" />
            </div>
          </div>
          <button type="submit" className="btn btn-amber" style={{ width: '100%', marginTop: 6 }} disabled={saving}>
            {saving ? 'Assigning…' : 'Assign task →'}
          </button>
        </form>
      </div>
    </div>
  );
}
