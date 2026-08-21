const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const reportController = require('../controllers/report.controller');
const adminRoutes = require('./admin.routes');
const { protect } = require('../middleware/auth');

const router = Router();

router.post('/auth/register', authController.handleRegister);
router.post('/auth/login', authController.handleLogin);

router.get('/reports/mine', protect, reportController.handleListMyReports);
router.post('/reports', protect, reportController.handleCreateReport);
router.delete('/reports/:id', protect, reportController.handleDeleteReport);

router.use('/admin', adminRoutes);

module.exports = router;
