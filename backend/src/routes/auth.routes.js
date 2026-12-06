const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const authAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many authentication attempts. Try again later.' }
});

const accountChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many security changes. Try again later.' }
});

router.post('/register', authAttemptLimiter, authController.register);
router.post('/login', authAttemptLimiter, authController.login);
router.post('/google', authAttemptLimiter, authController.googleAuth);
router.get('/me', authMiddleware, authController.getProfile);
router.put('/password', authMiddleware, accountChangeLimiter, authController.changePassword);
router.put('/security-pin', authMiddleware, accountChangeLimiter, authController.changeSecurityPin);

module.exports = router;
