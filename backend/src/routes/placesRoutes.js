const express = require('express');
const { getGoogleTempoRentals, proxyPlacePhoto } = require('../controllers/tempoController');

const router = express.Router();

router.get('/tempo-rentals', getGoogleTempoRentals);
router.get('/photo', proxyPlacePhoto);

module.exports = router;
