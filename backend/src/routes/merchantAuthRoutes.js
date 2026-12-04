const express = require('express');
const {
  getMerchantProfile,
  loginMerchant,
  registerMerchant,
  forgotPasswordSendOtp,
  forgotPasswordVerifyOtp,
  forgotPasswordReset,
  changeMerchantPassword,
} = require('../controllers/merchantAuthController');
const { merchantAuth } = require('../middleware/merchantAuth');

const router = express.Router();

router.post('/register', registerMerchant);
router.post('/login', loginMerchant);
router.post('/forgot-password/send-otp', forgotPasswordSendOtp);
router.post('/forgot-password/verify-otp', forgotPasswordVerifyOtp);
router.post('/forgot-password/reset', forgotPasswordReset);
router.put('/change-password', merchantAuth, changeMerchantPassword);
router.get('/me', merchantAuth, getMerchantProfile);

module.exports = router;
