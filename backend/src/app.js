const fs = require('fs');
const express = require('express');
const cors = require('cors');
const path = require('path');
const env = require('./config/env');
const apiRoutes = require('./routes');
const { getRobotsTxt, getSitemapXml } = require('./controllers/seoController');
const {
  buildSeoMetadata,
  injectSeoIntoHtml,
  resolveRequestOrigin,
} = require('./services/seoService');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const FRONTEND_DIST_DIR = path.resolve(__dirname, '../../frontend/dist');
const FRONTEND_DIST_INDEX = path.join(FRONTEND_DIST_DIR, 'index.html');

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Serve uploaded vehicle, user, and review images
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Dynamic SEO endpoints at root
app.get('/robots.txt', getRobotsTxt);
app.get('/sitemap.xml', getSitemapXml);

// Android Digital Asset Links verification
app.get('/.well-known/assetlinks.json', (req, res) => {
  const { packageName, sha256Fingerprints } = env.androidAppLinks;
  res.setHeader('Content-Type', 'application/json');
  res.status(200).json([
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: packageName,
        sha256_cert_fingerprints: sha256Fingerprints,
      },
    },
  ]);
});

app.use('/api', apiRoutes);

if (fs.existsSync(FRONTEND_DIST_INDEX)) {
  app.use(express.static(FRONTEND_DIST_DIR, { index: false }));

  app.get('*', async (req, res, next) => {
    if (
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads') ||
      req.path.startsWith('/.well-known')
    ) {
      return next();
    }
    try {
      const htmlTemplate = fs.readFileSync(FRONTEND_DIST_INDEX, 'utf8');
      const origin = resolveRequestOrigin(req);
      const seo = await buildSeoMetadata({ pathname: req.path, origin });
      const html = injectSeoIntoHtml(htmlTemplate, seo);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(html);
    } catch (error) {
      return next(error);
    }
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message: 'Welcome to TempoWala - Travel Tempo Rental API',
      health: '/api/health',
    });
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
