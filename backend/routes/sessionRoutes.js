const express = require('express');
const sessionController = require('../controllers/sessionController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createSessionValidator,
  updateSessionStatusValidator,
} = require('../validators/communicationValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', sessionController.listMySessions);
router.post('/', createSessionValidator, validate, sessionController.createSession);
router.patch('/:id/status', updateSessionStatusValidator, validate, sessionController.updateSessionStatus);

module.exports = router;
