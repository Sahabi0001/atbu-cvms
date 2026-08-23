const router = require('express').Router();
const ctrl = require('../controllers/reportController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);
router.get('/summary', requireRole('admin'), ctrl.summary);

module.exports = router;
