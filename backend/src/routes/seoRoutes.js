const express = require('express');
const { getRobotsTxt, getSeoHead, getSitemapXml } = require('../controllers/seoController');
const {
  getPublicFooterContext,
  getPublicResolvePath,
} = require('../controllers/seoLocationController');

const router = express.Router();

router.get('/head', getSeoHead);
router.get('/resolve-path', getPublicResolvePath);
router.get('/footer-context', getPublicFooterContext);
router.get('/robots.txt', getRobotsTxt);
router.get('/sitemap.xml', getSitemapXml);

module.exports = router;
