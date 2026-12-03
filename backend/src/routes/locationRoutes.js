const express = require('express');
const { getAutocomplete, selectLocation } = require('../controllers/locationController');

const router = express.Router();

router.get('/autocomplete', getAutocomplete);
router.post('/select', selectLocation);

module.exports = router;
