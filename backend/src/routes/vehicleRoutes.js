const express = require('express');
const { getVehicles, getVehicleDetails } = require('../controllers/vehicleController');

const router = express.Router();

router.get('/', getVehicles);
router.get('/:id', getVehicleDetails);

module.exports = router;
