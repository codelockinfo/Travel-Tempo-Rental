const express = require('express');
const { fetchPublicSettings } = require('../controllers/siteSettingsController');

const router = express.Router();

router.get('/', fetchPublicSettings);

module.exports = router;
