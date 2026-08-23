const router = require('express').Router();
const ctrl = require('../controllers/routeController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);

router.get('/', ctrl.listRoutes);
router.post('/', requireRole('admin'), ctrl.createRoute);
router.delete('/:id', requireRole('admin'), ctrl.deleteRoute);

module.exports = router;
