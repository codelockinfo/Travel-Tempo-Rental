const express = require('express');
const healthRoutes = require('./healthRoutes');
const adminRoutes = require('./adminRoutes');
const vehicleRoutes = require('./vehicleRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/admin', adminRoutes);
router.use('/vehicles', vehicleRoutes);

module.exports = router;
