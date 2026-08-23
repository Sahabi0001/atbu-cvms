import { useEffect, useState } from 'react';
import api from '../../api/client';
import { usePageHeader } from '../../context/PageHeaderContext';
import { useAuth } from '../../context/AuthContext';
import { CatBadge, StatusBadge } from '../../components/ui/Badge';

export default function DriverVehicle() {
  usePageHeader('My Vehicle', 'Details of your currently assigned vehicle');
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await api.get('/vehicles');
      setVehicle(data.vehicles.find((v) => v.driver_id === user.driverId) || null);
      setLoading(false);
    })();
  }, [user.driverId]);

  if (loading) return <div className="center-spinner"><div className="spinner"></div></div>;

  if (!vehicle) {
    return (
      <div className="panel"><div className="panel-body">
        <div className="empty-state"><div className="e-ic">🛺</div><b>No vehicle assigned</b>Contact the Transport Office to be linked to a vehicle</div>
      </div></div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-head"><h3>{vehicle.plate_no}</h3><StatusBadge status={vehicle.status} /></div>
      <div className="panel-body">
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <div><div className="page-sub">Vehicle ID</div><div className="idtag">{vehicle.id}</div></div>
          <div><div className="page-sub">Category</div><CatBadge category={vehicle.category} /></div>
          <div><div className="page-sub">Registered</div><div>{new Date(vehicle.date_registered).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div></div>
        </div>
      </div>
    </div>
  );
}
