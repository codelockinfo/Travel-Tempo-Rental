const express = require('express');
const {
  getMerchantProfile,
  loginMerchant,
  registerMerchant,
} = require('../controllers/merchantAuthController');
const { merchantAuth } = require('../middleware/merchantAuth');

const router = express.Router();

router.post('/register', registerMerchant);
router.post('/login', loginMerchant);
router.get('/me', merchantAuth, getMerchantProfile);

module.exports = router;
