import { useEffect, useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { StatusBadge } from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';

function initials(name) {
  return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}

function DriverForm({ existing, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: existing?.name || '',
    phone: existing?.phone || '',
    license: existing?.license_no || '',
    status: existing?.status || 'pending'
  });
  const [saving, setSaving] = useState(false);
  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (existing) {
        await api.put(`/drivers/${existing.id}`, form);
        toast('Driver updated', 'ok');
      } else {
        await api.post('/drivers', form);
        toast('Driver registered', 'ok');
      }
      onSaved();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not save driver', 'err');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={existing ? 'Edit Driver' : 'Register New Driver'} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="form-grid">
          <div className="field full"><label>Full name</label><input required value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Musa Idris" /></div>
          <div className="field"><label>Phone number</label><input required value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="080…" /></div>
          <div className="field"><label>License number</label><input required value={form.license} onChange={(e) => set('license', e.target.value)} placeholder="BCH-…" /></div>
          <div className="field full">
            <label>Verification status</label>
            <select value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : (existing ? 'Save changes' : 'Register driver')}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminDrivers() {
  usePageHeader('Driver Registry', 'Register drivers and verify their documents');
  const toast = useToast();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null);

  async function load() {
    setLoading(true);
    const { data } = await api.get('/drivers', { params: q ? { q } : {} });
    setDrivers(data.drivers);
    setLoading(false);
  }

  useEffect(() => { load(); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  async function verify(id) {
    try {
      const d = drivers.find((x) => x.id === id);
      await api.put(`/drivers/${id}`, { name: d.name, phone: d.phone, license: d.license_no, status: 'verified' });
      toast('Driver verified', 'ok');
      load();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not verify driver', 'err');
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this driver from the registry?')) return;
    try {
      await api.delete(`/drivers/${id}`);
      toast('Driver removed', 'ok');
      load();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not remove driver — they may still be linked to a vehicle or trip.', 'err');
    }
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <div className="search-box"><span className="sic">🔎</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or ID…" /></div>
        <button className="btn btn-amber" onClick={() => setModal('new')}>+ Register Driver</button>
      </div>
      <div className="panel-body" style={{ padding: 0 }}>
        {loading ? <div className="center-spinner"><div className="spinner"></div></div> : (
          <table>
            <thead><tr><th>Driver</th><th>Driver ID</th><th>Phone</th><th>License No.</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {drivers.map((d) => (
                <tr key={d.id}>
                  <td><div className="name-cell"><div className="avatar-init">{initials(d.name)}</div><div><b>{d.name}</b></div></div></td>
                  <td className="idtag">{d.id}</td>
                  <td>{d.phone}</td>
                  <td className="mono">{d.license_no}</td>
                  <td><StatusBadge status={d.status} /></td>
                  <td>
                    <div className="actions-row">
                      {d.status === 'pending' && <button className="btn btn-amber btn-sm" onClick={() => verify(d.id)}>Verify</button>}
                      <button className="btn btn-ghost btn-sm" onClick={() => setModal(d)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
              {drivers.length === 0 && (
                <tr><td colSpan={6}><div className="empty-state"><div className="e-ic">🪪</div><b>No drivers match</b></div></td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <DriverForm existing={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); load(); }} />
      )}
    </div>
  );
}
