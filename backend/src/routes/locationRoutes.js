const express = require('express');
const { getAutocomplete, getNearbyAreas, selectLocation } = require('../controllers/locationController');

const router = express.Router();

router.get('/autocomplete', getAutocomplete);
router.post('/select', selectLocation);
router.get('/nearby-areas', getNearbyAreas);

module.exports = router;
