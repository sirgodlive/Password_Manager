const express = require('express');
const router = express.Router();
const {
  createPaymentIntent,
  confirmPayment,
  getPaymentHistory,
  handleWebhook,
} = require('../controllers/payment.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

router.post('/create-intent', authenticateToken, createPaymentIntent);
router.post('/confirm', authenticateToken, confirmPayment);
router.get('/history', authenticateToken, getPaymentHistory);
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

module.exports = router;