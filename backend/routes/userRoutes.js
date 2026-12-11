const express = require('express');
const memberController = require('../controllers/memberController');
const { authenticate, optionalAuthenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/v1/users/members - public member discovery (city defaults to Wardha on the frontend)
router.get('/members', optionalAuthenticate, memberController.listMembers);

// GET /api/v1/users/me/matches - rule-based skill matches for the logged-in user
router.get('/me/matches', authenticate, memberController.getMyMatches);

module.exports = router;
