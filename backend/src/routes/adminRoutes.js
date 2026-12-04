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
  getAdminBlogs,
  getAdminBlogById,
  addAdminBlog,
  editAdminBlog,
  removeAdminBlog,
  getPublicBlogCategories,
  addAdminBlogCategory,
  uploadBlogEditorImage,
} = require('../controllers/blogController');
const {
  getLocationDashboard,
  saveAdminStateHandler,
  deleteAdminStateHandler,
  saveAdminCityHandler,
  deleteAdminCityHandler,
  saveAdminAreaHandler,
  deleteAdminAreaHandler,
  saveAdminFooterAndTemplates,
  syncAdminSeoLinks,
} = require('../controllers/seoLocationController');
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

// Blogs & Blog Categories (List, Get, Create, Update, Delete, Image Upload)
router.get('/blogs', getAdminBlogs);
router.get('/blogs/categories', getPublicBlogCategories);
router.post('/blogs/categories', addAdminBlogCategory);
router.post('/blogs/upload-image', uploadBlogEditorImage);
router.get('/blogs/:id', getAdminBlogById);
router.post('/blogs', addAdminBlog);
router.put('/blogs/:id', editAdminBlog);
router.delete('/blogs/:id', removeAdminBlog);

// Programmatic Location SEO (State -> City -> Area) & Dynamic Footer
router.get('/seo-location/dashboard', getLocationDashboard);

router.post('/seo-location/states', saveAdminStateHandler);
router.put('/seo-location/states/:id', saveAdminStateHandler);
router.delete('/seo-location/states/:id', deleteAdminStateHandler);

router.post('/seo-location/cities', saveAdminCityHandler);
router.put('/seo-location/cities/:id', saveAdminCityHandler);
router.delete('/seo-location/cities/:id', deleteAdminCityHandler);

router.post('/seo-location/areas', saveAdminAreaHandler);
router.put('/seo-location/areas/:id', saveAdminAreaHandler);
router.delete('/seo-location/areas/:id', deleteAdminAreaHandler);

router.put('/seo-location/footer-config', saveAdminFooterAndTemplates);
router.post('/seo-location/sync', syncAdminSeoLinks);

// Admin Notifications
router.get('/notifications', getAdminNotifications);
router.patch('/notifications/read-all', readAllAdminNotifications);
router.patch('/notifications/:id/read', readAdminNotification);

module.exports = router;
