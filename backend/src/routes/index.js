const express = require('express');
const healthRoutes = require('./healthRoutes');
const adminRoutes = require('./adminRoutes');
const vehicleRoutes = require('./vehicleRoutes');
const merchantAuthRoutes = require('./merchantAuthRoutes');
const reviewRoutes = require('./reviewRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/admin', adminRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/merchants', merchantAuthRoutes);
router.use('/reviews', reviewRoutes);

module.exports = router;
