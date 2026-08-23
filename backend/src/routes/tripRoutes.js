const router = require('express').Router();
const ctrl = require('../controllers/tripController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);

router.get('/', ctrl.listTrips);                                       // office/admin see all, drivers see only their own
router.post('/', requireRole('admin', 'office'), ctrl.createTrip);      // assign a task
router.patch('/:id/status', requireRole('admin', 'office', 'driver'), ctrl.updateTripStatus);

module.exports = router;
