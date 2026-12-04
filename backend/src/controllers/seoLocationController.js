const programmaticSeo = require('../models/seoProgrammaticService');
const { sendError, sendSuccess } = require('../utils/apiResponse');

const triggerAsyncSeoSync = () => {
  programmaticSeo.invalidateSeoCaches();
  programmaticSeo
    .refreshAllSeoLandingCounts()
    .catch((err) => console.warn('[SEO-Sync] Background refresh skipped:', err?.message));
};

async function getPublicResolvePath(req, res, next) {
  try {
    const rawPath = String(req.query.path || '/').trim();
    const resolution = await programmaticSeo.resolveDynamicPath(rawPath);
    return sendSuccess(res, {
      message: 'Path resolved successfully',
      data: resolution,
    });
  } catch (error) {
    return next(error);
  }
}

async function getPublicFooterContext(req, res, next) {
  try {
    const data = await programmaticSeo.getDynamicFooterContext({
      stateSlug: req.query.stateSlug ? String(req.query.stateSlug) : '',
      citySlug: req.query.citySlug ? String(req.query.citySlug) : '',
      areaSlug: req.query.areaSlug ? String(req.query.areaSlug) : '',
      visitorState: req.query.visitorState ? String(req.query.visitorState) : '',
      visitorCity: req.query.visitorCity ? String(req.query.visitorCity) : '',
      visitorArea: req.query.visitorArea ? String(req.query.visitorArea) : '',
      scope: req.query.scope ? String(req.query.scope) : 'detail',
    });
    return sendSuccess(res, { message: 'Footer context fetched', data });
  } catch (error) {
    return next(error);
  }
}

async function getLocationDashboard(req, res, next) {
  try {
    const data = await programmaticSeo.getAdminLocationDashboard();
    return sendSuccess(res, { message: 'Location dashboard loaded', data });
  } catch (error) {
    return next(error);
  }
}

async function saveAdminStateHandler(req, res, next) {
  try {
    const id = req.params.id || req.body?.id || null;
    if (!id && !String(req.body?.name || '').trim()) {
      return sendError(res, { statusCode: 400, message: 'State name is required' });
    }
    const state = await programmaticSeo.upsertAdminState(id, req.body);
    if (!state) return sendError(res, { statusCode: 404, message: 'State not found' });
    triggerAsyncSeoSync();
    return sendSuccess(res, { message: 'State saved successfully', data: { state } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, { statusCode: 409, message: 'State name or slug already exists' });
    }
    return next(error);
  }
}

async function deleteAdminStateHandler(req, res, next) {
  try {
    const ok = await programmaticSeo.deleteAdminState(req.params.id);
    if (!ok) return sendError(res, { statusCode: 404, message: 'State not found' });
    triggerAsyncSeoSync();
    return sendSuccess(res, { message: 'State deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

async function saveAdminCityHandler(req, res, next) {
  try {
    const id = req.params.id || req.body?.id || null;
    if (
      !id &&
      (!String(req.body?.name || '').trim() || !Number(req.body?.stateId || req.body?.state_id))
    ) {
      return sendError(res, { statusCode: 400, message: 'City name and state are required' });
    }
    const city = await programmaticSeo.upsertAdminCity(id, req.body);
    if (!city) return sendError(res, { statusCode: 404, message: 'City not found' });
    triggerAsyncSeoSync();
    return sendSuccess(res, { message: 'City saved successfully', data: { city } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, { statusCode: 409, message: 'City or slug already exists in this state' });
    }
    return next(error);
  }
}

async function deleteAdminCityHandler(req, res, next) {
  try {
    const ok = await programmaticSeo.deleteAdminCity(req.params.id);
    if (!ok) return sendError(res, { statusCode: 404, message: 'City not found' });
    triggerAsyncSeoSync();
    return sendSuccess(res, { message: 'City deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

async function saveAdminAreaHandler(req, res, next) {
  try {
    const id = req.params.id || req.body?.id || null;
    if (
      !id &&
      (!String(req.body?.name || '').trim() || !Number(req.body?.cityId || req.body?.city_id))
    ) {
      return sendError(res, { statusCode: 400, message: 'Area name and city are required' });
    }
    const area = await programmaticSeo.upsertAdminArea(id, req.body);
    if (!area) return sendError(res, { statusCode: 404, message: 'Area not found' });
    triggerAsyncSeoSync();
    return sendSuccess(res, { message: 'Area saved successfully', data: { area } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, { statusCode: 409, message: 'Area or slug already exists in this city' });
    }
    return next(error);
  }
}

async function deleteAdminAreaHandler(req, res, next) {
  try {
    const ok = await programmaticSeo.deleteAdminArea(req.params.id);
    if (!ok) return sendError(res, { statusCode: 404, message: 'Area not found' });
    triggerAsyncSeoSync();
    return sendSuccess(res, { message: 'Area deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

async function saveAdminFooterAndTemplates(req, res, next) {
  try {
    const { templates = {}, footerSeoConfig = {} } = req.body || {};
    const saved = await programmaticSeo.saveGlobalSeoConfig({ templates, footerSeoConfig });
    return sendSuccess(res, {
      message: 'SEO templates & dynamic footer configuration saved',
      data: saved,
    });
  } catch (error) {
    return next(error);
  }
}

async function syncAdminSeoLinks(req, res, next) {
  try {
    const summary = await programmaticSeo.syncSeoCountsAndLinks();
    return sendSuccess(res, {
      message: `Synced ${summary.syncedVehicles} vehicles & refreshed ${summary.totalRulesUpdated} SEO routes`,
      data: summary,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getPublicResolvePath,
  getPublicFooterContext,
  getLocationDashboard,
  saveAdminStateHandler,
  deleteAdminStateHandler,
  saveAdminCityHandler,
  deleteAdminCityHandler,
  saveAdminAreaHandler,
  deleteAdminAreaHandler,
  saveAdminFooterAndTemplates,
  syncAdminSeoLinks,
};
