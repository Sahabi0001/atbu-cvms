const router = require('express').Router();
const ctrl = require('../controllers/driverController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);

router.get('/', ctrl.listDrivers);
router.get('/:id', ctrl.getDriver);
router.post('/', requireRole('admin'), ctrl.createDriver);
router.put('/:id', requireRole('admin'), ctrl.updateDriver); // also used to verify/suspend a driver
router.delete('/:id', requireRole('admin'), ctrl.deleteDriver);

module.exports = router;
