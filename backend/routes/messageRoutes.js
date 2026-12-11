const express = require('express');
const messageController = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { sendMessageValidator } = require('../validators/communicationValidator');

const router = express.Router();

router.use(authenticate);

router.get('/conversations', messageController.listConversations);
router.get('/exchange/:exchangeId', messageController.getExchangeMessages);
router.post('/exchange/:exchangeId', sendMessageValidator, validate, messageController.sendMessage);

module.exports = router;
