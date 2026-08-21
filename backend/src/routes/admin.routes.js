const { Router } = require('express');
const adminController = require('../controllers/admin.controller');
const { protect, requireAdmin } = require('../middleware/auth');

const router = Router();

router.use(protect, requireAdmin);

router.get('/reports', adminController.handleAdminListReports);
router.patch('/reports/:id/status', adminController.handleAdminUpdateReportStatus);
router.delete('/reports/:id', adminController.handleAdminDeleteReport);
router.get('/users', adminController.handleAdminListUsers);
router.patch('/users/:id/password', adminController.handleAdminResetPassword);
router.delete('/users/:id', adminController.handleAdminDeleteUser);

module.exports = router;
