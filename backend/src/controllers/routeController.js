const pool = require('../config/db');
const { generateRouteId } = require('../utils/generateId');

async function listRoutes(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM routes ORDER BY name ASC');
    const routes = rows.map(r => ({ ...r, stops: typeof r.stops === 'string' ? JSON.parse(r.stops) : r.stops }));
    res.json({ routes });
  } catch (err) {
    next(err);
  }
}

async function createRoute(req, res, next) {
  try {
    const { name, stops } = req.body;
    if (!name || !stops || !Array.isArray(stops) || stops.length < 2) {
      return res.status(400).json({ message: 'A route needs a name and at least two stops.' });
    }
    const id = generateRouteId();
    await pool.query('INSERT INTO routes (id, name, stops) VALUES (?, ?, ?)', [id, name.trim(), JSON.stringify(stops)]);
    res.status(201).json({ message: 'Route added.', id });
  } catch (err) {
    next(err);
  }
}

async function deleteRoute(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM routes WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Route not found.' });
    res.json({ message: 'Route removed.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listRoutes, createRoute, deleteRoute };
