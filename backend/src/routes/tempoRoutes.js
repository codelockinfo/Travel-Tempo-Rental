const express = require('express');
const { searchTempos } = require('../controllers/tempoController');

const router = express.Router();

router.get('/search', searchTempos);

module.exports = router;
