const express = require('express');
const profileController = require('../controllers/profileController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { updateProfileValidator } = require('../validators/profileValidator');

const router = express.Router();

// Authenticated user's own profile (always scoped to req.user.id)
router.get('/me', authenticate, profileController.getMyProfile);
router.put('/me', authenticate, updateProfileValidator, validate, profileController.updateMyProfile);

// Public member profile
router.get('/:userId', profileController.getPublicProfile);

module.exports = router;
