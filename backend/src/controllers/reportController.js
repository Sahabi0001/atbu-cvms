const pool = require('../config/db');

async function summary(req, res, next) {
  try {
    const [[vehicleCount]] = await pool.query('SELECT COUNT(*) AS count FROM vehicles');
    const [[activeVehicles]] = await pool.query("SELECT COUNT(*) AS count FROM vehicles WHERE status = 'active'");
    const [[driverCount]] = await pool.query('SELECT COUNT(*) AS count FROM drivers');
    const [[pendingDrivers]] = await pool.query("SELECT COUNT(*) AS count FROM drivers WHERE status = 'pending'");
    const [[verifiedDrivers]] = await pool.query("SELECT COUNT(*) AS count FROM drivers WHERE status = 'verified'");
    const [[liveTrips]] = await pool.query("SELECT COUNT(*) AS count FROM trips WHERE status IN ('assigned','in_progress')");
    const [[completedTrips]] = await pool.query("SELECT COUNT(*) AS count FROM trips WHERE status = 'completed'");
    const [[tripCount]] = await pool.query('SELECT COUNT(*) AS count FROM trips');
    const [[routeCount]] = await pool.query('SELECT COUNT(*) AS count FROM routes');
    const [fleetByCategory] = await pool.query('SELECT category, COUNT(*) AS count FROM vehicles GROUP BY category');

    res.json({
      vehicles: { total: vehicleCount.count, active: activeVehicles.count },
      drivers: { total: driverCount.count, pending: pendingDrivers.count, verified: verifiedDrivers.count },
      trips: { total: tripCount.count, live: liveTrips.count, completed: completedTrips.count },
      routes: { total: routeCount.count },
      fleetByCategory
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { summary };
