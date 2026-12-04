const express = require('express');
const { sendOtp, verifyOtp, getMe } = require('../controllers/adminAuthController');
const { getDashboard } = require('../controllers/adminDashboardController');
const {
  getMerchants,
  getMerchantDetails,
  addAdminMerchant,
  editAdminMerchant,
  removeAdminMerchant,
  toggleMerchantStatus,
} = require('../controllers/adminMerchantController');
const {
  getAdminTempoDetails,
  addAdminMerchantTempo,
  editAdminTempo,
  toggleAdminTempoStatus,
  removeAdminTempo,
} = require('../controllers/adminTempoController');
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
const {
  getAdminInquiries,
  toggleAdminInquiryStatus,
  removeAdminInquiry,
} = require('../controllers/inquiryController');
const {
  getAdminReviews,
  toggleAdminReviewStatus,
  removeAdminReview,
} = require('../controllers/reviewController');
const {
  getAdminNotifications,
  readAdminNotification,
  readAllAdminNotifications,
} = require('../controllers/adminNotificationController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

// Public Admin Auth routes (Email OTP)
router.post('/auth/send-otp', sendOtp);
router.post('/auth/verify-otp', verifyOtp);

// Protected Admin routes
router.use(requireAdminAuth);

router.get('/auth/me', getMe);
router.get('/dashboard', getDashboard);

// Merchants (List, View, Add, Edit, Block/Unblock, Delete)
router.get('/merchants', getMerchants);
router.post('/merchants', addAdminMerchant);
router.get('/merchants/:id', getMerchantDetails);
router.patch('/merchants/:id', editAdminMerchant);
router.patch('/merchants/:id/status', toggleMerchantStatus);
router.delete('/merchants/:id', removeAdminMerchant);

// Merchant Tempos (View, Add, Edit, Status, Delete)
router.post('/merchants/:merchantId/tempos', addAdminMerchantTempo);
router.get('/tempos/:id', getAdminTempoDetails);
router.patch('/tempos/:id', editAdminTempo);
router.patch('/tempos/:id/status', toggleAdminTempoStatus);
router.delete('/tempos/:id', removeAdminTempo);

// Vehicle Types (Add, Edit, Activate/Deactivate, Delete)
router.get('/vehicle-types', getAdminVehicleTypes);
router.post('/vehicle-types', addAdminVehicleType);
router.patch('/vehicle-types/:id', editAdminVehicleType);
router.patch('/vehicle-types/:id/status', toggleAdminVehicleTypeStatus);
router.delete('/vehicle-types/:id', removeAdminVehicleType);

// Site Settings (SEO & Identity, Social Media, Contact Information, Scripts & Advanced)
router.get('/settings', fetchAdminSettings);
router.put('/settings', saveAdminSettings);

// Contact Inquiries (List, Status, Delete)
router.get('/inquiries', getAdminInquiries);
router.patch('/inquiries/:id/status', toggleAdminInquiryStatus);
router.delete('/inquiries/:id', removeAdminInquiry);

// Customer Reviews (List, Approve/Reject Status, Delete)
router.get('/reviews', getAdminReviews);
router.patch('/reviews/:id/status', toggleAdminReviewStatus);
router.delete('/reviews/:id', removeAdminReview);

// Admin Notifications
router.get('/notifications', getAdminNotifications);
router.patch('/notifications/read-all', readAllAdminNotifications);
router.patch('/notifications/:id/read', readAdminNotification);

module.exports = router;
