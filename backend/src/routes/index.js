const express = require('express');
const healthRoutes = require('./healthRoutes');
const adminRoutes = require('./adminRoutes');
const vehicleRoutes = require('./vehicleRoutes');
const merchantAuthRoutes = require('./merchantAuthRoutes');
const reviewRoutes = require('./reviewRoutes');
const locationRoutes = require('./locationRoutes');
const tempoRoutes = require('./tempoRoutes');
const placesRoutes = require('./placesRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/admin', adminRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/merchants', merchantAuthRoutes);
router.use('/reviews', reviewRoutes);
router.use('/locations', locationRoutes);
router.use('/tempos', tempoRoutes);
router.use('/places', placesRoutes);

module.exports = router;
