const express = require('express');
const { getPublicVehicleTypes } = require('../controllers/vehicleTypeController');

const router = express.Router();

router.get('/', getPublicVehicleTypes);

module.exports = router;
