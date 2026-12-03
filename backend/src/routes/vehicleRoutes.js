const express = require('express');
const {
  addVehicle,
  editVehicle,
  getMyVehicles,
  getVehicleDetails,
  getVehicles,
  removeVehicle,
} = require('../controllers/vehicleController');
const { merchantAuth } = require('../middleware/merchantAuth');

const router = express.Router();

router.get('/', getVehicles);
router.get('/my', merchantAuth, getMyVehicles);
router.post('/', merchantAuth, addVehicle);
router.put('/:id', merchantAuth, editVehicle);
router.delete('/:id', merchantAuth, removeVehicle);
router.get('/:id', getVehicleDetails);

module.exports = router;
