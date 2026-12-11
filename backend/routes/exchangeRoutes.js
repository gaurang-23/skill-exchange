const express = require('express');
const exchangeController = require('../controllers/exchangeController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createExchangeValidator, updateStatusValidator } = require('../validators/exchangeValidator');

const router = express.Router();

// Every exchange route requires authentication; participant checks happen in exchangeService
router.use(authenticate);

router.get('/stats', exchangeController.getMyExchangeStats);
router.get('/', exchangeController.listMyExchanges);
router.post('/', createExchangeValidator, validate, exchangeController.createExchange);
router.get('/:id', exchangeController.getExchangeById);
router.patch('/:id/status', updateStatusValidator, validate, exchangeController.updateExchangeStatus);

module.exports = router;
