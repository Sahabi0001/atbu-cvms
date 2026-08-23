const pool = require('../config/db');

/**
 * Generates a human-readable, unique reference ID such as ATBU-VEH-0005.
 * Counts existing rows in the table to determine the next sequence number,
 * then appends a short random suffix to avoid collisions under concurrency.
 */
async function generateId(table, prefix) {
  const [rows] = await pool.query(`SELECT COUNT(*) AS count FROM ${table}`);
  const seq = String(rows[0].count + 1).padStart(4, '0');
  const suffix = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `${prefix}-${seq}-${suffix}`;
}

function generateRouteId() {
  return 'RT-' + Math.random().toString(36).slice(2, 6).toUpperCase();
}

module.exports = { generateId, generateRouteId };
