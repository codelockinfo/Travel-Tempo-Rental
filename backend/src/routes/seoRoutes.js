const express = require('express');
const { getRobotsTxt, getSeoHead, getSitemapXml } = require('../controllers/seoController');

const router = express.Router();

router.get('/head', getSeoHead);
router.get('/robots.txt', getRobotsTxt);
router.get('/sitemap.xml', getSitemapXml);

module.exports = router;
