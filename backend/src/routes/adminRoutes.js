const express = require('express');
const { sendOtp, verifyOtp, getMe } = require('../controllers/adminAuthController');
const { getDashboard } = require('../controllers/adminDashboardController');
const {
  getMerchants,
  getMerchantDetails,
  toggleMerchantStatus,
} = require('../controllers/adminMerchantController');
const { getAdminTempoDetails } = require('../controllers/adminTempoController');
const {
  getAdminVehicleTypes,
  addAdminVehicleType,
  editAdminVehicleType,
  toggleAdminVehicleTypeStatus,
  removeAdminVehicleType,
} = require('../controllers/vehicleTypeController');
const {
  fetchAdminSettings,
  saveAdminSettings,
} = require('../controllers/siteSettingsController');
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

// Vehicle Types (Add, Edit, Activate/Deactivate, Delete)
router.get('/vehicle-types', getAdminVehicleTypes);
router.post('/vehicle-types', addAdminVehicleType);
router.patch('/vehicle-types/:id', editAdminVehicleType);
router.patch('/vehicle-types/:id/status', toggleAdminVehicleTypeStatus);
router.delete('/vehicle-types/:id', removeAdminVehicleType);

// Site Settings (SEO & Identity, Social Media, Contact Information, Scripts & Advanced)
router.get('/settings', fetchAdminSettings);
router.put('/settings', saveAdminSettings);

module.exports = router;
