const pool = require('../config/db');
const { generateId } = require('../utils/generateId');

async function listVehicles(req, res, next) {
  try {
    const { q, category, status } = req.query;
    let sql = `SELECT v.*, d.name AS driver_name, r.name AS route_name
               FROM vehicles v
               LEFT JOIN drivers d ON v.driver_id = d.id
               LEFT JOIN routes r ON v.route_id = r.id
               WHERE 1=1`;
    const params = [];

    if (q) {
      sql += ' AND (v.plate_no LIKE ? OR v.id LIKE ? OR d.name LIKE ?)';
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    if (category) {
      sql += ' AND v.category = ?';
      params.push(category);
    }
    if (status) {
      sql += ' AND v.status = ?';
      params.push(status);
    }
    sql += ' ORDER BY v.date_registered DESC';

    const [rows] = await pool.query(sql, params);
    res.json({ vehicles: rows });
  } catch (err) {
    next(err);
  }
}

async function getVehicle(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT v.*, d.name AS driver_name, d.phone AS driver_phone, d.status AS driver_status, r.name AS route_name
       FROM vehicles v
       LEFT JOIN drivers d ON v.driver_id = d.id
       LEFT JOIN routes r ON v.route_id = r.id
       WHERE v.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Vehicle not found.' });
    res.json({ vehicle: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function createVehicle(req, res, next) {
  try {
    const { plate, category, driverId, route, status } = req.body;
    if (!plate || !category) {
      return res.status(400).json({ message: 'Plate number and category are required.' });
    }
    const id = await generateId('vehicles', 'ATBU-VEH');
    await pool.query(
      'INSERT INTO vehicles (id, plate_no, category, driver_id, route_id, status) VALUES (?, ?, ?, ?, ?, ?)',
      [id, plate.trim(), category, driverId || null, route || null, status || 'active']
    );
    res.status(201).json({ message: 'Vehicle registered.', id });
  } catch (err) {
    next(err);
  }
}

async function updateVehicle(req, res, next) {
  try {
    const { plate, category, driverId, route, status } = req.body;
    const [result] = await pool.query(
      'UPDATE vehicles SET plate_no = ?, category = ?, driver_id = ?, route_id = ?, status = ? WHERE id = ?',
      [plate, category, driverId || null, route || null, status, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Vehicle not found.' });
    res.json({ message: 'Vehicle updated.' });
  } catch (err) {
    next(err);
  }
}

async function deleteVehicle(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM vehicles WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Vehicle not found.' });
    res.json({ message: 'Vehicle removed.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listVehicles, getVehicle, createVehicle, updateVehicle, deleteVehicle };
