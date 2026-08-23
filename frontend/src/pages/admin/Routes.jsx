import { useEffect, useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import Modal from '../../components/ui/Modal';
import RouteLine from '../../components/ui/RouteLine';
import { useToast } from '../../context/ToastContext';

function RouteForm({ onClose, onSaved }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [stops, setStops] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const stopList = stops.split(',').map((s) => s.trim()).filter(Boolean);
      await api.post('/routes', { name, stops: stopList });
      toast('Route added', 'ok');
      onSaved();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not add route', 'err');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Add Campus Route" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field"><label>Route name</label><input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Gubi ↔ Yelwa Shuttle" /></div>
        <div className="field"><label>Stops (comma-separated, in order)</label><textarea required rows={3} value={stops} onChange={(e) => setStops(e.target.value)} placeholder="Gubi Campus, Awala Junction" /></div>
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Add route'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminRoutes() {
  usePageHeader('Campus Routes', 'Routes connecting Gubi, Yelwa and Awala');
  const toast = useToast();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await api.get('/routes');
    setRoutes(data.routes);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function handleDelete(id) {
    if (!window.confirm('Remove this route?')) return;
    try {
      await api.delete(`/routes/${id}`);
      toast('Route removed', 'ok');
      load();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not remove route — it may still be in use by a trip.', 'err');
    }
  }

  return (
    <div className="panel">
      <div className="panel-head"><h3>All routes</h3><button className="btn btn-amber" onClick={() => setModal(true)}>+ Add Route</button></div>
      <div className="panel-body">
        {loading ? <div className="center-spinner"><div className="spinner"></div></div> : (
          <>
            {routes.map((r) => (
              <div key={r.id} style={{ padding: '14px 0', borderBottom: '1px solid #F0ECE2' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div><b style={{ color: 'var(--navy)' }}>{r.name}</b> <span className="idtag" style={{ marginLeft: 8 }}>{r.id}</span></div>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>Remove</button>
                </div>
                <RouteLine stops={r.stops} />
              </div>
            ))}
            {routes.length === 0 && <div className="empty-state"><b>No routes yet</b></div>}
          </>
        )}
      </div>
      {modal && <RouteForm onClose={() => setModal(false)} onSaved={() => { setModal(false); load(); }} />}
    </div>
  );
}
