const pool = require('../config/db');
const { generateId } = require('../utils/generateId');

async function listDrivers(req, res, next) {
  try {
    const { q, status } = req.query;
    let sql = 'SELECT * FROM drivers WHERE 1=1';
    const params = [];
    if (q) {
      sql += ' AND (name LIKE ? OR id LIKE ?)';
      params.push(`%${q}%`, `%${q}%`);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    sql += ' ORDER BY date_registered DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ drivers: rows });
  } catch (err) {
    next(err);
  }
}

async function getDriver(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM drivers WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Driver not found.' });
    res.json({ driver: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function createDriver(req, res, next) {
  try {
    const { name, phone, license, status } = req.body;
    if (!name || !phone || !license) {
      return res.status(400).json({ message: 'Name, phone and license number are required.' });
    }
    const id = await generateId('drivers', 'ATBU-DRV');
    await pool.query(
      'INSERT INTO drivers (id, name, phone, license_no, status) VALUES (?, ?, ?, ?, ?)',
      [id, name.trim(), phone.trim(), license.trim(), status || 'pending']
    );
    res.status(201).json({ message: 'Driver registered.', id });
  } catch (err) {
    next(err);
  }
}

async function updateDriver(req, res, next) {
  try {
    const { name, phone, license, status } = req.body;
    const [result] = await pool.query(
      'UPDATE drivers SET name = ?, phone = ?, license_no = ?, status = ? WHERE id = ?',
      [name, phone, license, status, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Driver not found.' });
    res.json({ message: 'Driver updated.' });
  } catch (err) {
    next(err);
  }
}

async function deleteDriver(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM drivers WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Driver not found.' });
    res.json({ message: 'Driver removed.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listDrivers, getDriver, createDriver, updateDriver, deleteDriver };
