const express = require('express');
const { sendOtp, verifyOtp, getMe } = require('../controllers/adminAuthController');
const { getDashboard } = require('../controllers/adminDashboardController');
const {
  getMerchants,
  getMerchantDetails,
  toggleMerchantStatus,
} = require('../controllers/adminMerchantController');
const { getAdminTempoDetails } = require('../controllers/adminTempoController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

// Public Admin Auth routes (Email OTP)
router.post('/auth/send-otp', sendOtp);
router.post('/auth/verify-otp', verifyOtp);

// Protected Admin routes
router.use(requireAdminAuth);

router.get('/auth/me', getMe);
router.get('/dashboard', getDashboard);

// Merchants (View + Block/Unblock only)
router.get('/merchants', getMerchants);
router.get('/merchants/:id', getMerchantDetails);
router.patch('/merchants/:id/status', toggleMerchantStatus);

// Merchant Tempos (View only)
router.get('/tempos/:id', getAdminTempoDetails);

module.exports = router;
