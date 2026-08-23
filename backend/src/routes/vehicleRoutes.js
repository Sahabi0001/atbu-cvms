const router = require('express').Router();
const ctrl = require('../controllers/vehicleController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken); // all vehicle endpoints require login

router.get('/', ctrl.listVehicles);                                  // any authenticated role can view/search
router.get('/:id', ctrl.getVehicle);
router.post('/', requireRole('admin'), ctrl.createVehicle);
router.put('/:id', requireRole('admin'), ctrl.updateVehicle);
router.delete('/:id', requireRole('admin'), ctrl.deleteVehicle);

module.exports = router;
