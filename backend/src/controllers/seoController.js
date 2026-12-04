const {
  buildSeoMetadata,
  generateRobotsTxt,
  generateSitemapXml,
  renderSeoHeadHtml,
  resolveRequestOrigin,
} = require('../services/seoService');
const { sendSuccess } = require('../utils/apiResponse');

async function getSeoHead(req, res, next) {
  try {
    const origin = resolveRequestOrigin(req);
    const pathname = typeof req.query.path === 'string' ? req.query.path : '/';
    const seo = await buildSeoMetadata({ pathname, origin });
    const headHtml = renderSeoHeadHtml(seo);

    return sendSuccess(res, {
      message: 'SEO metadata resolved',
      data: { seo, headHtml },
    });
  } catch (error) {
    return next(error);
  }
}

function getRobotsTxt(req, res) {
  const origin = resolveRequestOrigin(req);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.status(200).send(generateRobotsTxt(origin));
}

async function getSitemapXml(req, res, next) {
  try {
    const origin = resolveRequestOrigin(req);
    const xml = await generateSitemapXml(origin);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    return res.status(200).send(xml);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getSeoHead,
  getRobotsTxt,
  getSitemapXml,
};
