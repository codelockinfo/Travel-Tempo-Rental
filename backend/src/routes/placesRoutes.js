const express = require('express');
const {
  getGooglePlaceDetails,
  getGoogleTempoRentals,
  proxyPlacePhoto,
} = require('../controllers/tempoController');

const router = express.Router();

router.get('/tempo-rentals', getGoogleTempoRentals);
router.get('/details/:placeId', getGooglePlaceDetails);
router.get('/photo', proxyPlacePhoto);

module.exports = router;
