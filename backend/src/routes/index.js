const express = require('express');
const healthRoutes = require('./healthRoutes');
const adminRoutes = require('./adminRoutes');
const vehicleRoutes = require('./vehicleRoutes');
const vehicleTypeRoutes = require('./vehicleTypeRoutes');
const siteSettingsRoutes = require('./siteSettingsRoutes');
const merchantAuthRoutes = require('./merchantAuthRoutes');
const reviewRoutes = require('./reviewRoutes');
const locationRoutes = require('./locationRoutes');
const tempoRoutes = require('./tempoRoutes');
const placesRoutes = require('./placesRoutes');
const seoRoutes = require('./seoRoutes');
const inquiryRoutes = require('./inquiryRoutes');
const blogRoutes = require('./blogRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/admin', adminRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/vehicle-types', vehicleTypeRoutes);
router.use('/settings', siteSettingsRoutes);
router.use('/merchants', merchantAuthRoutes);
router.use('/reviews', reviewRoutes);
router.use('/locations', locationRoutes);
router.use('/tempos', tempoRoutes);
router.use('/places', placesRoutes);
router.use('/seo', seoRoutes);
router.use('/inquiries', inquiryRoutes);
router.use('/blogs', blogRoutes);

module.exports = router;
