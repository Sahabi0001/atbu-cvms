import { useEffect, useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { CatBadge, StatusBadge } from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';

function VehicleForm({ existing, drivers, routes, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    plate: existing?.plate_no || '',
    category: existing?.category || 'shuttle_bus',
    driverId: existing?.driver_id || '',
    route: existing?.route_id || '',
    status: existing?.status || 'active'
  });
  const [saving, setSaving] = useState(false);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (existing) {
        await api.put(`/vehicles/${existing.id}`, form);
        toast('Vehicle updated', 'ok');
      } else {
        await api.post('/vehicles', form);
        toast('Vehicle registered', 'ok');
      }
      onSaved();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not save vehicle', 'err');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={existing ? 'Edit Vehicle' : 'Register New Vehicle'} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="form-grid">
          <div className="field full">
            <label>Plate number</label>
            <input required value={form.plate} onChange={(e) => set('plate', e.target.value)} placeholder="e.g. BA 221 KJA" />
          </div>
          <div className="field full">
            <label>Category</label>
            <select value={form.category} onChange={(e) => set('category', e.target.value)}>
              <option value="shuttle_bus">Shuttle Bus</option>
              <option value="keke_conventional">Conventional Keke NAPEP</option>
              <option value="keke_solar">Solar-Powered Keke NAPEP</option>
            </select>
          </div>
          <div className="field full">
            <label>Assign driver (optional)</label>
            <select value={form.driverId} onChange={(e) => set('driverId', e.target.value)}>
              <option value="">— Unassigned —</option>
              {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="field full">
            <label>Default route (optional)</label>
            <select value={form.route} onChange={(e) => set('route', e.target.value)}>
              <option value="">— None —</option>
              {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="field full">
            <label>Status</label>
            <select value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : (existing ? 'Save changes' : 'Register vehicle')}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminVehicles() {
  usePageHeader('Vehicle Registry', 'Register and manage shuttle buses, conventional and solar Keke NAPEP');
  const toast = useToast();
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [modal, setModal] = useState(null); // null | 'new' | vehicle object

  async function load() {
    setLoading(true);
    const params = {};
    if (q) params.q = q;
    if (catFilter) params.category = catFilter;
    const [v, d, r] = await Promise.all([
      api.get('/vehicles', { params }),
      api.get('/drivers'),
      api.get('/routes')
    ]);
    setVehicles(v.data.vehicles);
    setDrivers(d.data.drivers);
    setRoutes(r.data.routes);
    setLoading(false);
  }

  useEffect(() => { load(); }, [q, catFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDelete(id) {
    if (!window.confirm('Remove this vehicle from the registry?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      toast('Vehicle removed', 'ok');
      load();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not remove vehicle', 'err');
    }
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <div className="actions-row">
          <div className="search-box"><span className="sic">🔎</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search plate or ID…" /></div>
          <select className="filter-select" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="">All categories</option>
            <option value="shuttle_bus">Shuttle Bus</option>
            <option value="keke_conventional">Keke NAPEP</option>
            <option value="keke_solar">Solar Keke</option>
          </select>
        </div>
        <button className="btn btn-amber" onClick={() => setModal('new')}>+ Register Vehicle</button>
      </div>
      <div className="panel-body" style={{ padding: 0 }}>
        {loading ? <div className="center-spinner"><div className="spinner"></div></div> : (
          <table>
            <thead><tr><th>Vehicle ID</th><th>Plate No.</th><th>Category</th><th>Assigned Driver</th><th>Route</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td className="idtag">{v.id}</td>
                  <td><b>{v.plate_no}</b></td>
                  <td><CatBadge category={v.category} /></td>
                  <td>{v.driver_name || <span style={{ color: 'var(--slate)' }}>Unassigned</span>}</td>
                  <td>{v.route_name || <span style={{ color: 'var(--slate)' }}>Unassigned</span>}</td>
                  <td><StatusBadge status={v.status} /></td>
                  <td>
                    <div className="actions-row">
                      <button className="btn btn-ghost btn-sm" onClick={() => setModal(v)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(v.id)}>Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
              {vehicles.length === 0 && (
                <tr><td colSpan={7}><div className="empty-state"><div className="e-ic">🚐</div><b>No vehicles match</b>Try a different search or filter</div></td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <VehicleForm
          existing={modal === 'new' ? null : modal}
          drivers={drivers}
          routes={routes}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
}
