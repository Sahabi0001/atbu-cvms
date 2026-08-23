const pool = require('../config/db');
const { generateId } = require('../utils/generateId');

const TRIP_SELECT = `
  SELECT t.*, v.plate_no, v.category AS vehicle_category, d.name AS driver_name, r.name AS route_name, r.stops AS route_stops
  FROM trips t
  JOIN vehicles v ON t.vehicle_id = v.id
  JOIN drivers d ON t.driver_id = d.id
  JOIN routes r ON t.route_id = r.id
`;

function mapTrip(row) {
  return { ...row, route_stops: typeof row.route_stops === 'string' ? JSON.parse(row.route_stops) : row.route_stops };
}

async function listTrips(req, res, next) {
  try {
    const { status, driverId, vehicleId, mine } = req.query;
    let sql = TRIP_SELECT + ' WHERE 1=1';
    const params = [];

    // Drivers can only ever see their own trips, regardless of query params.
    const effectiveDriverId = req.user.role === 'driver' ? req.user.driverId : driverId;

    if (status) { sql += ' AND t.status = ?'; params.push(status); }
    if (effectiveDriverId) { sql += ' AND t.driver_id = ?'; params.push(effectiveDriverId); }
    if (vehicleId) { sql += ' AND t.vehicle_id = ?'; params.push(vehicleId); }
    sql += ' ORDER BY t.assigned_at DESC';

    const [rows] = await pool.query(sql, params);
    res.json({ trips: rows.map(mapTrip) });
  } catch (err) {
    next(err);
  }
}

async function createTrip(req, res, next) {
  try {
    const { vehicleId, driverId, routeId, assignedBy, notes } = req.body;
    if (!vehicleId || !driverId || !routeId) {
      return res.status(400).json({ message: 'Vehicle, driver and route are all required to assign a task.' });
    }
    const id = await generateId('trips', 'ATBU-TRP');
    await pool.query(
      'INSERT INTO trips (id, vehicle_id, driver_id, route_id, assigned_by, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, vehicleId, driverId, routeId, assignedBy || 'Transport Office', 'assigned', notes || null]
    );
    // Keep the vehicle-driver link in sync if the vehicle had no driver set.
    await pool.query('UPDATE vehicles SET driver_id = ? WHERE id = ? AND driver_id IS NULL', [driverId, vehicleId]);

    res.status(201).json({ message: 'Task assigned.', id });
  } catch (err) {
    next(err);
  }
}

async function updateTripStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['assigned', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    // A driver may only update their own trips.
    if (req.user.role === 'driver') {
      const [rows] = await pool.query('SELECT driver_id FROM trips WHERE id = ?', [req.params.id]);
      if (!rows[0]) return res.status(404).json({ message: 'Trip not found.' });
      if (rows[0].driver_id !== req.user.driverId) {
        return res.status(403).json({ message: 'You can only update your own trips.' });
      }
    }

    const completedAt = status === 'completed' ? new Date() : null;
    const [result] = await pool.query(
      'UPDATE trips SET status = ?, completed_at = ? WHERE id = ?',
      [status, completedAt, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Trip not found.' });
    res.json({ message: 'Trip status updated.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listTrips, createTrip, updateTripStatus };
