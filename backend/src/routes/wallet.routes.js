const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const walletController = require('../controllers/wallet.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const transferLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many transfer attempts. Try again later.' }
});

router.use(authMiddleware);

router.get('/balances', walletController.getWallets);
router.post('/transfer', transferLimiter, walletController.transfer);
router.get('/history', walletController.getHistory);
// Marketplace-friendly REST endpoints. They share the same atomic wallet engine
// as the legacy dashboard routes above.
router.post('/transactions', transferLimiter, walletController.createTransaction);
router.get('/transactions', walletController.getHistory);
router.get('/transactions/:transactionId', walletController.getTransaction);
router.get('/audit', walletController.getLedgerAudit);

module.exports = router;
