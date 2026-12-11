const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { categoryValidator, resolveReportValidator } = require('../validators/moderationValidator');

const router = express.Router();

// Every admin route requires a valid JWT AND role === 'ADMIN' from MySQL
router.use(authenticate, authorize('ADMIN'));

router.get('/stats', adminController.getStats);

router.get('/users', adminController.listUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);

router.get('/categories', adminController.listCategories);
router.post('/categories', categoryValidator, validate, adminController.createCategory);
router.put('/categories/:id', categoryValidator, validate, adminController.updateCategory);
router.patch('/categories/:id/status', adminController.toggleCategoryStatus);

router.get('/skills', adminController.listSkills);
router.patch('/skills/:id/status', adminController.moderateSkillStatus);

router.get('/exchanges', adminController.listExchanges);

router.get('/reports', adminController.listReports);
router.patch('/reports/:id', resolveReportValidator, validate, adminController.resolveReport);

router.get('/reviews', adminController.listReviews);
router.patch('/reviews/:id/status', adminController.moderateReviewStatus);

module.exports = router;
