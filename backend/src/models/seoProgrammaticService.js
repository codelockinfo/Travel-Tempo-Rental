const { pool } = require('../config/db');
const env = require('../config/env');
const googlePlacesService = require('../services/googlePlacesService');
const { getSiteSettings } = require('./siteSettingsModel');

const SEO_CACHE_TTL_MS = 5 * 60 * 1000;
const resolveCache = new Map();
const footerCache = new Map();
const seoGoogleCache = new Map();
let sitemapDirty = true;

const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'uploads',
  'nearby',
  'place',
  'search',
  'tempo',
  'add-tempo',
  'my-vehicles',
  'settings',
  'about',
  'contact',
  'blogs',
  'blog',
  'privacy-policy',
  'terms-and-conditions',
  'sitemap.xml',
  'robots.txt',
  'favicon.ico',
]);

const FOOTER_SEO_DEFAULTS = {
  enabled: true,
  heading: 'Explore Options Near Me',
  showVehicleTypesSection: true,
  showStatesSection: true,
  showCitiesSection: true,
  showAreasSection: true,
  showPopularSearchesSection: true,
  maxVehicleTypeLinks: 18,
  maxStateLinks: 12,
  maxCityLinks: 15,
  maxAreaLinks: 15,
  maxPopularSearchLinks: 12,
  hideEmptyLinks: true,
  enableGoogleFallbackOnSeoPages: false,
  defaultStateSlug: '',
  sectionOrder: ['vehicle_types', 'cities', 'areas', 'popular_searches'],
  keywordTemplates: [
    { id: 'best-veh-loc', pattern: 'Best {category} in {location}', enabled: true },
    { id: 'veh-rental-loc', pattern: '{category} Rental in {location}', enabled: true },
    { id: 'veh-hire-loc', pattern: '{category} Hire in {location}', enabled: true },
    { id: 'top-veh-loc', pattern: 'Top {category} in {location}', enabled: true },
    { id: 'veh-booking-loc', pattern: '{category} Booking in {location}', enabled: true },
  ],
  homeKeywordTemplates: [
    { id: 'home-best-near', pattern: 'Best {category} near me', enabled: true },
    { id: 'home-rent-near', pattern: '{category} on rent nearby', enabled: true },
    { id: 'home-hire-near', pattern: 'Hire {category} near me', enabled: true },
    { id: 'home-closest', pattern: 'Closest {category} available', enabled: true },
  ],
};

const SEO_TEMPLATE_DEFAULTS = {
  stateTitleTemplate: 'Best Tempo & Vehicle Rentals in {state} | {siteName}',
  stateDescTemplate:
    'Browse {count}+ verified tempo, pickup, and commercial vehicle rental operators across popular cities in {state} on {siteName}.',
  cityTitleTemplate: 'Best Tempo & Vehicle Rentals in {city}, {state} | {siteName}',
  cityDescTemplate:
    'Discover {count}+ verified rental tempos, pickups, and top service areas in {city}, {state} on {siteName}.',
  areaTitleTemplate: 'Best Tempo & Vehicle Rentals in {area}, {city} | {siteName}',
  areaDescTemplate:
    'Find reliable vehicle rentals and verified tempo operators in {area}, {city}, {state}. Compare options and call owners directly on {siteName}.',
  categoryTitleTemplate: 'Best {category} Rental in {location} | {siteName}',
  categoryDescTemplate:
    'Discover top-rated {category} rental in {location} ({count} options). Compare capacities, operator details, and call directly on {siteName}.',
};

function toSlug(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

function cachedGet(store, key) {
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    store.delete(key);
    return null;
  }
  return hit.value;
}

function cachedSet(store, key, value, ttlMs = SEO_CACHE_TTL_MS) {
  if (store.size > 1500) {
    const oldest = store.keys().next().value;
    if (oldest) store.delete(oldest);
  }
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

function invalidateSeoCaches() {
  resolveCache.clear();
  footerCache.clear();
  seoGoogleCache.clear();
  sitemapDirty = true;
}

function isSitemapDirty() {
  return sitemapDirty;
}

function markSitemapClean() {
  sitemapDirty = false;
}

function parseJsonSafe(raw, fallback = null) {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function renderMetaTemplate(template = '', vars = {}) {
  let out = String(template || '');
  const categoryVal = vars.category || vars.vehicle || vars.vehicle_name || 'Rental Vehicles';
  const countVal = Number.isFinite(Number(vars.count))
    ? Number(vars.count).toLocaleString()
    : 'top';
  const siteVal = vars.siteName || vars.website_name || 'TempoWala';

  const entries = {
    state: vars.state || '',
    city: vars.city || '',
    area: vars.area || '',
    location: vars.location || vars.area || vars.city || vars.state || '',
    category: categoryVal,
    vehicle: categoryVal,
    vehicle_name: categoryVal,
    siteName: siteVal,
    website_name: siteVal,
    count: countVal,
  };

  for (const [k, v] of Object.entries(entries)) {
    out = out.replace(new RegExp(`\\{${k}\\}`, 'gi'), String(v));
  }
  return out.replace(/\s+/g, ' ').replace(/,\s*,/g, ',').replace(/,\s*\|/g, ' |').trim();
}

function buildStateBasePath(state) {
  if (!state?.slug) return '/';
  return `/${state.slug}`;
}

function buildCityBasePath(state, city) {
  if (!state?.slug || !city?.slug) return '/';
  return `/${state.slug}/${city.slug}`;
}

function buildAreaBasePath(state, city, area) {
  const cityPath = buildCityBasePath(state, city);
  if (!area?.slug) return cityPath;
  return `${cityPath}/${area.slug}`;
}

function buildVehicleLocationPath(vehicleType, state = null, city = null, area = null) {
  if (!vehicleType?.slug) return '/';
  if (area?.slug && city?.slug && state?.slug) {
    return `/${vehicleType.slug}/${state.slug}/${city.slug}/${area.slug}`;
  }
  if (city?.slug && state?.slug) {
    return `/${vehicleType.slug}/${state.slug}/${city.slug}`;
  }
  if (state?.slug) {
    return `/${vehicleType.slug}/${state.slug}`;
  }
  return `/${vehicleType.slug}`;
}

async function getSeoGlobalConfig() {
  const cached = cachedGet(resolveCache, '__global_config__');
  if (cached) return cached;

  const [siteSettings, [cfgRows]] = await Promise.all([
    getSiteSettings().catch(() => null),
    pool
      .query('SELECT seo_programmatic_config FROM site_settings ORDER BY id ASC LIMIT 1')
      .catch(() => [[]]),
  ]);

  const siteName = siteSettings?.site_name || 'TempoWala';
  const saved = parseJsonSafe(cfgRows?.[0]?.seo_programmatic_config, {}) || {};
  const locationSeo = saved.templates || {};
  const footerSaved = saved.footerSeoConfig || {};

  const footerSeoConfig = {
    ...FOOTER_SEO_DEFAULTS,
    ...footerSaved,
    keywordTemplates:
      Array.isArray(footerSaved.keywordTemplates) && footerSaved.keywordTemplates.length
        ? footerSaved.keywordTemplates
        : FOOTER_SEO_DEFAULTS.keywordTemplates,
    homeKeywordTemplates:
      Array.isArray(footerSaved.homeKeywordTemplates) && footerSaved.homeKeywordTemplates.length
        ? footerSaved.homeKeywordTemplates
        : FOOTER_SEO_DEFAULTS.homeKeywordTemplates,
  };

  const templates = {
    stateTitleTemplate: locationSeo.stateTitleTemplate || SEO_TEMPLATE_DEFAULTS.stateTitleTemplate,
    stateDescTemplate: locationSeo.stateDescTemplate || SEO_TEMPLATE_DEFAULTS.stateDescTemplate,
    cityTitleTemplate: locationSeo.cityTitleTemplate || SEO_TEMPLATE_DEFAULTS.cityTitleTemplate,
    cityDescTemplate: locationSeo.cityDescTemplate || SEO_TEMPLATE_DEFAULTS.cityDescTemplate,
    areaTitleTemplate: locationSeo.areaTitleTemplate || SEO_TEMPLATE_DEFAULTS.areaTitleTemplate,
    areaDescTemplate: locationSeo.areaDescTemplate || SEO_TEMPLATE_DEFAULTS.areaDescTemplate,
    categoryTitleTemplate:
      locationSeo.categoryTitleTemplate || SEO_TEMPLATE_DEFAULTS.categoryTitleTemplate,
    categoryDescTemplate:
      locationSeo.categoryDescTemplate || SEO_TEMPLATE_DEFAULTS.categoryDescTemplate,
  };

  const result = { siteName, templates, footerSeoConfig };
  cachedSet(resolveCache, '__global_config__', result, 60 * 1000);
  return result;
}

async function saveGlobalSeoConfig({ templates = {}, footerSeoConfig = {} } = {}) {
  const payload = JSON.stringify({ templates, footerSeoConfig });
  const [rows] = await pool.query('SELECT id FROM site_settings ORDER BY id ASC LIMIT 1');
  if (rows[0]) {
    await pool.query('UPDATE site_settings SET seo_programmatic_config = ? WHERE id = ?', [
      payload,
      rows[0].id,
    ]);
  }
  invalidateSeoCaches();
  return getSeoGlobalConfig();
}

/* ================================
   SQL VEHICLE MATCHING HELPERS
================================ */

function buildVehicleWhereSql({ state = null, city = null, area = null, vehicleType = null }) {
  const conditions = ["v.status = 'active'", "m.status = 'active'"];
  const params = [];

  if (state) {
    conditions.push(
      `(
        v.state_id = ?
        OR EXISTS (
          SELECT 1 FROM cities cs
          WHERE cs.state_id = ? AND LOWER(v.city) = LOWER(cs.name)
        )
      )`
    );
    params.push(Number(state.id), Number(state.id));
  }

  if (city) {
    const cleanCity = String(city.name || '').trim().toLowerCase();
    conditions.push('(v.city_id = ? OR LOWER(v.city) = ? OR LOWER(v.city) LIKE ?)');
    params.push(Number(city.id), cleanCity, `%${cleanCity}%`);
  }

  if (area) {
    const cleanArea = String(area.name || '').trim().toLowerCase();
    conditions.push(
      '(v.area_id = ? OR LOWER(v.area) = ? OR LOWER(v.area) LIKE ? OR LOWER(v.address) LIKE ?)'
    );
    params.push(Number(area.id), cleanArea, `%${cleanArea}%`, `%${cleanArea}%`);
  }

  if (vehicleType) {
    const cleanType = String(vehicleType.name || '').trim().toLowerCase();
    conditions.push(
      '(v.vehicle_type_id = ? OR LOWER(v.vehicle_name) LIKE ? OR LOWER(v.description) LIKE ?)'
    );
    params.push(Number(vehicleType.id), `%${cleanType}%`, `%${cleanType}%`);
  }

  return { whereSql: conditions.join(' AND '), params };
}

async function queryMatchingVehicles(scope, limit = 60) {
  const { whereSql, params } = buildVehicleWhereSql(scope);
  const [rows] = await pool.query(
    `SELECT
       v.id,
       v.merchant_id,
       v.vehicle_type_id,
       v.vehicle_name,
       v.slug,
       v.vehicle_capacity,
       v.description,
       v.available_for,
       v.vehicle_photos,
       v.city,
       v.area,
       v.address,
       v.latitude,
       v.longitude,
       v.status,
       v.created_at,
       m.name AS owner_name,
       m.mobile_number AS owner_mobile,
       m.email AS owner_email,
       vt.name AS vehicle_type_name,
       COUNT(r.id) AS review_count,
       COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     LEFT JOIN vehicle_types vt ON vt.id = v.vehicle_type_id
     LEFT JOIN reviews r ON r.vehicle_id = v.id AND r.status = 'approved'
     WHERE ${whereSql}
     GROUP BY v.id
     ORDER BY v.created_at DESC, v.id DESC
     LIMIT ?`,
    [...params, Number(limit)]
  );
  return rows;
}

async function countMatchingVehicles(scope) {
  const { whereSql, params } = buildVehicleWhereSql(scope);
  const [rows] = await pool.query(
    `SELECT COUNT(DISTINCT v.id) AS cnt
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     WHERE ${whereSql}`,
    params
  );
  return Number(rows[0]?.cnt || 0);
}

/* ================================
   SYNC ENGINE (Vehicles -> States/Cities/Areas & Landing Rules)
================================ */

async function syncAllVehicleLocationLinks() {
  const [[states], [cities], [areas], [vehicles]] = await Promise.all([
    pool.query("SELECT id, name, slug FROM states WHERE status = 'active'"),
    pool.query("SELECT id, state_id, name, slug FROM cities WHERE status = 'active'"),
    pool.query("SELECT id, state_id, city_id, name, slug FROM areas WHERE status = 'active'"),
    pool.query('SELECT id, vehicle_name, slug, city, area FROM vehicles ORDER BY id ASC'),
  ]);

  const usedSlugs = new Set(
    vehicles.map((v) => String(v.slug || '').trim().toLowerCase()).filter(Boolean)
  );

  let updated = 0;
  for (const v of vehicles) {
    const vCity = String(v.city || '').trim().toLowerCase();
    const vCitySlug = toSlug(vCity);
    const matchedCity =
      cities.find((c) => c.name.toLowerCase() === vCity || c.slug === vCitySlug) || null;

    let matchedState = null;
    if (matchedCity?.state_id) {
      matchedState = states.find((s) => Number(s.id) === Number(matchedCity.state_id)) || null;
    }

    let matchedArea = null;
    if (matchedCity && v.area) {
      const vArea = String(v.area || '').trim().toLowerCase();
      const vAreaSlug = toSlug(vArea);
      matchedArea =
        areas.find(
          (a) =>
            Number(a.city_id) === Number(matchedCity.id) &&
            (a.name.toLowerCase() === vArea || a.slug === vAreaSlug)
        ) || null;
    }

    let nextSlug = String(v.slug || '').trim();
    if (!nextSlug) {
      const baseSlug = [toSlug(v.vehicle_name || 'tempo'), toSlug(v.city || 'surat')]
        .filter(Boolean)
        .join('-')
        .slice(0, 200) || `tempo-${v.id}`;
      let candidate = baseSlug;
      let suffix = 2;
      while (usedSlugs.has(candidate)) {
        candidate = `${baseSlug}-${suffix}`;
        suffix += 1;
      }
      usedSlugs.add(candidate);
      nextSlug = candidate;
    }

    await pool.query(
      'UPDATE vehicles SET slug = ?, state_id = ?, city_id = ?, area_id = ? WHERE id = ?',
      [nextSlug, matchedState?.id || null, matchedCity?.id || null, matchedArea?.id || null, v.id]
    );
    updated += 1;
  }
  return updated;
}

async function upsertLandingRule({
  canonicalPath,
  pageType,
  stateId = null,
  cityId = null,
  areaId = null,
  vehicleTypeId = null,
  count = 0,
  isIndexable = true,
}) {
  await pool.query(
    `INSERT INTO seo_landing_rules (
       canonical_path, page_type, state_id, city_id, area_id,
       vehicle_type_id, listing_count_cache, is_active, is_indexable, last_counted_at
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, NOW())
     ON DUPLICATE KEY UPDATE
       page_type = VALUES(page_type),
       state_id = VALUES(state_id),
       city_id = VALUES(city_id),
       area_id = VALUES(area_id),
       vehicle_type_id = VALUES(vehicle_type_id),
       listing_count_cache = VALUES(listing_count_cache),
       is_active = 1,
       is_indexable = VALUES(is_indexable),
       last_counted_at = NOW()`,
    [
      canonicalPath,
      pageType,
      stateId || null,
      cityId || null,
      areaId || null,
      vehicleTypeId || null,
      Number(count || 0),
      isIndexable && Number(count || 0) > 0 ? 1 : 0,
    ]
  );
}

async function refreshAllSeoLandingCounts() {
  const [[states], [cities], [areas], [vehicleTypes]] = await Promise.all([
    pool.query("SELECT * FROM states WHERE status = 'active'"),
    pool.query("SELECT * FROM cities WHERE status = 'active'"),
    pool.query("SELECT * FROM areas WHERE status = 'active'"),
    pool.query("SELECT * FROM vehicle_types WHERE status = 'active' ORDER BY sort_order ASC, id ASC"),
  ]);

  const stateById = new Map(states.map((s) => [Number(s.id), s]));
  const cityById = new Map(cities.map((c) => [Number(c.id), c]));

  let totalRulesUpdated = 0;

  // Deactivate stale rules (such as old country-prefixed paths) before refreshing
  await pool.query('UPDATE seo_landing_rules SET is_active = 0');

  const evaluateVehicleCombos = async ({ scope, pageType, ids }) => {
    for (const vt of vehicleTypes) {
      if (!vt.slug) continue;
      const vtCount = await countMatchingVehicles({ ...scope, vehicleType: vt });
      const isIdx =
        Boolean(vt.is_indexable ?? 1) &&
        vtCount >= Number(vt.min_listings_for_index || 1);
      await upsertLandingRule({
        canonicalPath: buildVehicleLocationPath(vt, scope.state, scope.city, scope.area),
        pageType,
        ...ids,
        vehicleTypeId: vt.id,
        count: vtCount,
        isIndexable: isIdx,
      });
      totalRulesUpdated += 1;
    }
  };

  for (const state of states) {
    const statePath = buildStateBasePath(state);
    const sCount = await countMatchingVehicles({ state });
    await upsertLandingRule({
      canonicalPath: statePath,
      pageType: 'STATE',
      stateId: state.id,
      count: sCount,
      isIndexable: Boolean(state.is_indexable),
    });
    totalRulesUpdated += 1;

    await evaluateVehicleCombos({
      scope: { state },
      pageType: 'STATE_VEHICLE',
      ids: { stateId: state.id },
    });
  }

  for (const city of cities) {
    const state = city.state_id ? stateById.get(Number(city.state_id)) : null;
    if (!state) continue;
    const cityPath = buildCityBasePath(state, city);
    const cityCount = await countMatchingVehicles({ state, city });

    await upsertLandingRule({
      canonicalPath: cityPath,
      pageType: 'CITY',
      stateId: state.id,
      cityId: city.id,
      count: cityCount,
      isIndexable: Boolean(state.is_indexable && city.is_indexable),
    });
    totalRulesUpdated += 1;

    await evaluateVehicleCombos({
      scope: { state, city },
      pageType: 'CITY_VEHICLE',
      ids: { stateId: state.id, cityId: city.id },
    });
  }

  for (const area of areas) {
    const city = cityById.get(Number(area.city_id));
    if (!city) continue;
    const state = city.state_id ? stateById.get(Number(city.state_id)) : null;
    if (!state) continue;
    const areaPath = buildAreaBasePath(state, city, area);
    const areaCount = await countMatchingVehicles({ state, city, area });

    await upsertLandingRule({
      canonicalPath: areaPath,
      pageType: 'AREA',
      stateId: state.id,
      cityId: city.id,
      areaId: area.id,
      count: areaCount,
      isIndexable: Boolean(state.is_indexable && city.is_indexable && area.is_indexable),
    });
    totalRulesUpdated += 1;

    await evaluateVehicleCombos({
      scope: { state, city, area },
      pageType: 'AREA_VEHICLE',
      ids: {
        stateId: state.id,
        cityId: city.id,
        areaId: area.id,
      },
    });
  }

  invalidateSeoCaches();
  return { totalRulesUpdated };
}

async function syncSeoCountsAndLinks() {
  const syncedVehicles = await syncAllVehicleLocationLinks();
  const { totalRulesUpdated } = await refreshAllSeoLandingCounts();
  return { syncedVehicles, totalRulesUpdated };
}

/* ================================
   PROGRAMMATIC PATH RESOLVER (State -> City -> Area)
================================ */

async function findVehicleTypeBySlugSegment(segment = '') {
  const clean = toSlug(segment);
  if (!clean) return { vehicleType: null, isAliasMatch: false };

  const [rows] = await pool.query(
    "SELECT * FROM vehicle_types WHERE status = 'active' ORDER BY sort_order ASC, id ASC"
  );

  const exact = rows.find((vt) => vt.slug === clean);
  if (exact) return { vehicleType: exact, isAliasMatch: false };

  const stripped = clean
    .replace(/^best-/, '')
    .replace(/^top-/, '')
    .replace(/^hire-/, '')
    .replace(/-rental$/, '')
    .replace(/-rentals$/, '')
    .replace(/-hire$/, '')
    .replace(/-on-rent$/, '');

  if (stripped && stripped !== clean) {
    const alias = rows.find((vt) => vt.slug === stripped);
    if (alias) return { vehicleType: alias, isAliasMatch: true };
  }

  return { vehicleType: null, isAliasMatch: false };
}

async function assembleResolvedPayload({
  kind,
  state = null,
  city = null,
  area = null,
  vehicleType = null,
  canonicalPath,
  redirectTo = null,
}) {
  const { siteName, templates, footerSeoConfig } = await getSeoGlobalConfig();
  const scope = { state, city, area, vehicleType };
  const vehicles = await queryMatchingVehicles(scope, 60);
  const listingCount = vehicles.length;

  let googleBusinesses = [];
  const googleFallbackEnabled = Boolean(footerSeoConfig.enableGoogleFallbackOnSeoPages);
  const minDbThreshold = env.search.minDbResultsBeforeFallback || 5;

  if (googleFallbackEnabled && listingCount < minDbThreshold && (state || city || area)) {
    const gCity = city?.name || state?.name || '';
    const gArea = area?.name || '';
    const gCacheKey = `${toSlug(gCity)}|${toSlug(gArea)}`;
    let rawGoogle = cachedGet(seoGoogleCache, gCacheKey);
    if (!rawGoogle) {
      try {
        rawGoogle = await googlePlacesService.searchTempoRentals({
          city: gCity,
          area: gArea,
        });
        cachedSet(seoGoogleCache, gCacheKey, rawGoogle, 6 * 60 * 60 * 1000);
      } catch {
        rawGoogle = [];
      }
    }
    if (Array.isArray(rawGoogle) && rawGoogle.length > 0) {
      if (vehicleType?.name) {
        const vtLower = vehicleType.name.toLowerCase();
        const matched = [];
        const others = [];
        for (const biz of rawGoogle) {
          const txt = `${biz.businessName || ''} ${biz.categoryLabel || ''}`.toLowerCase();
          if (txt.includes(vtLower)) matched.push(biz);
          else others.push(biz);
        }
        googleBusinesses = [...matched, ...others];
      } else {
        googleBusinesses = rawGoogle;
      }
    }
  }

  const [ruleRows] = canonicalPath
    ? await pool
        .query('SELECT * FROM seo_landing_rules WHERE canonical_path = ? LIMIT 1', [canonicalPath])
        .catch(() => [[]])
    : [[]];
  const customRule = ruleRows[0] || null;

  const locationDisplay = [area?.name, city?.name, state?.name].filter(Boolean).join(', ') || 'All Locations';
  const shortLocation = area?.name || city?.name || state?.name || 'All Locations';

  let rawTitle = '';
  let rawDesc = '';
  let rawH1 = '';
  let customIntro = customRule?.intro_copy || '';

  if (vehicleType) {
    rawTitle = customRule?.seo_title || templates.categoryTitleTemplate;
    rawDesc = customRule?.meta_description || templates.categoryDescTemplate;
    rawH1 =
      customRule?.h1_title ||
      (state ? `${vehicleType.name} Rental in ${shortLocation}` : `${vehicleType.name} Rental`);
  } else if (area) {
    rawTitle = customRule?.seo_title || area.seo_title || templates.areaTitleTemplate;
    rawDesc = customRule?.meta_description || area.meta_description || templates.areaDescTemplate;
    rawH1 =
      customRule?.h1_title ||
      area.h1_title ||
      `Best Tempo & Vehicle Rentals in ${area.name}, ${city?.name || ''}`;
    customIntro = customIntro || area.intro_copy || '';
  } else if (city) {
    rawTitle = customRule?.seo_title || city.seo_title || templates.cityTitleTemplate;
    rawDesc = customRule?.meta_description || city.meta_description || templates.cityDescTemplate;
    rawH1 =
      customRule?.h1_title ||
      city.h1_title ||
      `Best Tempo & Vehicle Rentals in ${city.name}, ${state?.name || ''}`;
    customIntro = customIntro || city.intro_copy || '';
  } else if (state) {
    rawTitle = customRule?.seo_title || state.seo_title || templates.stateTitleTemplate;
    rawDesc = customRule?.meta_description || state.meta_description || templates.stateDescTemplate;
    rawH1 =
      customRule?.h1_title ||
      state.h1_title ||
      `Best Tempo & Vehicle Rentals in ${state.name}`;
    customIntro = customIntro || state.intro_copy || '';
  }

  const vars = {
    state: state?.name || '',
    city: city?.name || '',
    area: area?.name || '',
    location: locationDisplay,
    category: vehicleType?.name || 'Tempo & Rental Vehicles',
    siteName,
    count: listingCount,
  };

  const seoTitle = renderMetaTemplate(rawTitle, vars);
  const metaDescription = renderMetaTemplate(rawDesc, vars);
  const h1 = renderMetaTemplate(rawH1, vars);

  const breadcrumbs = [];
  if (vehicleType) {
    breadcrumbs.push({ name: vehicleType.name, url: buildVehicleLocationPath(vehicleType) });
    if (state) {
      breadcrumbs.push({ name: state.name, url: buildVehicleLocationPath(vehicleType, state) });
    }
    if (city && state) {
      breadcrumbs.push({ name: city.name, url: buildVehicleLocationPath(vehicleType, state, city) });
    }
    if (area && city && state) {
      breadcrumbs.push({
        name: area.name,
        url: buildVehicleLocationPath(vehicleType, state, city, area),
      });
    }
  } else {
    if (state) breadcrumbs.push({ name: state.name, url: buildStateBasePath(state) });
    if (city && state) breadcrumbs.push({ name: city.name, url: buildCityBasePath(state, city) });
    if (area && city && state) {
      breadcrumbs.push({ name: area.name, url: buildAreaBasePath(state, city, area) });
    }
  }

  const providerMap = new Map();
  for (const v of vehicles) {
    if (!providerMap.has(v.merchant_id)) {
      providerMap.set(v.merchant_id, {
        id: v.merchant_id,
        name: v.owner_name,
        city: v.city,
        area: v.area,
      });
    }
  }

  const internalLinks = {
    cities: [],
    areas: [],
    siblingAreas: [],
    vehicleTypes: [],
  };

  if (state && !city && !area) {
    const [stateCities] = await pool.query(
      "SELECT * FROM cities WHERE state_id = ? AND status = 'active' ORDER BY is_popular DESC, display_order ASC, name ASC LIMIT 24",
      [Number(state.id)]
    );
    const cityLinksWithCount = await Promise.all(
      stateCities.map(async (c) => ({
        name: c.name,
        slug: c.slug,
        url: vehicleType
          ? buildVehicleLocationPath(vehicleType, state, c)
          : buildCityBasePath(state, c),
        count: await countMatchingVehicles({ state, city: c, vehicleType }),
      }))
    );
    internalLinks.cities = cityLinksWithCount.filter(
      (c) => !footerSeoConfig.hideEmptyLinks || c.count > 0 || listingCount === 0
    );
  }

  if (city && state) {
    const [cityAreas] = await pool.query(
      "SELECT * FROM areas WHERE city_id = ? AND status = 'active' ORDER BY display_order ASC, name ASC LIMIT 24",
      [Number(city.id)]
    );
    const areaLinks = await Promise.all(
      cityAreas.map(async (a) => ({
        name: a.name,
        slug: a.slug,
        url: vehicleType
          ? buildVehicleLocationPath(vehicleType, state, city, a)
          : buildAreaBasePath(state, city, a),
        count: await countMatchingVehicles({ state, city, area: a, vehicleType }),
      }))
    );
    const filteredAreas = areaLinks.filter(
      (a) => !footerSeoConfig.hideEmptyLinks || a.count > 0 || listingCount === 0
    );
    if (area) {
      internalLinks.siblingAreas = filteredAreas.filter((a) => a.slug !== area.slug).slice(0, 12);
    } else {
      internalLinks.areas = filteredAreas.slice(0, 20);
    }
  }

  const [allVehicleTypes] = await pool.query(
    "SELECT id, name, slug FROM vehicle_types WHERE status = 'active' ORDER BY sort_order ASC, name ASC"
  );

  const vtWithCount = await Promise.all(
    allVehicleTypes
      .filter((vt) => vt.slug && vt.slug !== vehicleType?.slug)
      .map(async (vt) => ({
        id: vt.id,
        name: vt.name,
        slug: vt.slug,
        url: buildVehicleLocationPath(vt, state, city, area),
        count: await countMatchingVehicles({ state, city, area, vehicleType: vt }),
      }))
  );
  internalLinks.vehicleTypes = vtWithCount.filter(
    (vt) => !footerSeoConfig.hideEmptyLinks || vt.count > 0 || listingCount === 0
  );

  const locationIndexable =
    (state ? Number(state.is_indexable) === 1 : true) &&
    (city ? Number(city.is_indexable) === 1 : true) &&
    (area ? Number(area.is_indexable) === 1 : true) &&
    (vehicleType ? Number(vehicleType.is_indexable ?? 1) === 1 : true) &&
    (customRule ? Number(customRule.is_indexable) === 1 : true);

  const isIndexable = Boolean(locationIndexable && listingCount > 0);
  const locKeywordLabel = area?.name || city?.name || state?.name || '';
  const keywords = vehicleType
    ? [
        `${vehicleType.name} Rental in ${locKeywordLabel}`,
        `${vehicleType.name} Hire in ${locKeywordLabel}`,
        `Best ${vehicleType.name} in ${locKeywordLabel}`,
        `${vehicleType.name} on Rent ${city?.name || ''}`.trim(),
        siteName,
      ].filter(Boolean)
    : [
        `Tempo Rental in ${locKeywordLabel}`,
        `Vehicle Rental in ${locKeywordLabel}`,
        `Best Tempo Traveller in ${locKeywordLabel}`,
        siteName,
      ].filter(Boolean);

  return {
    kind,
    canonicalPath,
    redirectTo,
    isIndexable,
    listingCount,
    location: {
      state: state ? { id: state.id, name: state.name, slug: state.slug } : null,
      city: city ? { id: city.id, name: city.name, slug: city.slug } : null,
      area: area ? { id: area.id, name: area.name, slug: area.slug } : null,
    },
    vehicleType: vehicleType
      ? { id: vehicleType.id, name: vehicleType.name, slug: vehicleType.slug, description: vehicleType.description }
      : null,
    breadcrumbs,
    seo: {
      title: seoTitle,
      description: metaDescription,
      h1,
      introCopy: customIntro,
      canonicalPath,
      siteName,
      keywords,
    },
    vehicles,
    googleBusinesses,
    googleFallbackEnabled,
    providers: Array.from(providerMap.values()),
    internalLinks,
  };
}

async function resolveDynamicPath(rawPath = '/') {
  const cleanRaw = String(rawPath || '/').split('?')[0].trim();
  const normalizedPath = `/${cleanRaw.replace(/^\/+|\/+$/g, '').toLowerCase()}`;
  const cacheKey = `path:${normalizedPath}`;
  const cached = cachedGet(resolveCache, cacheKey);
  if (cached) return cached;

  const segments = normalizedPath.split('/').filter(Boolean);
  if (!segments.length) return { kind: 'HOME' };

  const [seg1, seg2, seg3, seg4] = segments;
  if (RESERVED_SLUGS.has(seg1) || segments.length > 4) {
    return { kind: 'RESERVED' };
  }

  const caseMismatch = cleanRaw.replace(/^\/+|\/+$/g, '') !== segments.join('/');

  const [stateRows] = await pool.query(
    "SELECT * FROM states WHERE slug = ? AND status = 'active' LIMIT 1",
    [seg1]
  );
  const state = stateRows[0] || null;
  const { vehicleType: seg1VehicleType, isAliasMatch: seg1AliasMatch } = !state
    ? await findVehicleTypeBySlugSegment(seg1)
    : { vehicleType: null, isAliasMatch: false };

  // 1-Segment: /:stateSlug OR /:vehicleTypeSlug OR /:singleVehicleSlug
  if (segments.length === 1) {
    if (state) {
      const canonical = buildStateBasePath(state);
      const payload = await assembleResolvedPayload({
        kind: 'STATE',
        state,
        canonicalPath: canonical,
        redirectTo: caseMismatch ? canonical : null,
      });
      cachedSet(resolveCache, cacheKey, payload);
      return payload;
    }

    if (seg1VehicleType) {
      const canonical = buildVehicleLocationPath(seg1VehicleType);
      const payload = await assembleResolvedPayload({
        kind: 'VEHICLE_CATEGORY',
        vehicleType: seg1VehicleType,
        canonicalPath: canonical,
        redirectTo: seg1AliasMatch || caseMismatch ? canonical : null,
      });
      cachedSet(resolveCache, cacheKey, payload);
      return payload;
    }

    const [vehRows] = await pool.query(
      `SELECT
         v.*,
         m.name AS owner_name,
         m.email AS owner_email,
         m.mobile_number AS owner_mobile,
         COUNT(r.id) AS review_count,
         ROUND(AVG(r.rating), 1) AS avg_rating,
         st.id AS resolved_state_id, st.name AS resolved_state_name, st.slug AS resolved_state_slug,
         ct.id AS resolved_city_id, ct.name AS resolved_city_name, ct.slug AS resolved_city_slug,
         ar.id AS resolved_area_id, ar.name AS resolved_area_name, ar.slug AS resolved_area_slug
       FROM vehicles v
       INNER JOIN merchants m ON m.id = v.merchant_id
       LEFT JOIN reviews r ON r.vehicle_id = v.id AND r.status = 'approved'
       LEFT JOIN states st ON st.id = v.state_id
       LEFT JOIN cities ct ON ct.id = v.city_id
       LEFT JOIN areas ar ON ar.id = v.area_id
       WHERE v.slug = ? AND v.status = 'active' AND m.status = 'active'
       GROUP BY v.id
       LIMIT 1`,
      [seg1]
    );
    const vehicleRow = vehRows[0];
    if (vehicleRow) {
      const { siteName } = await getSeoGlobalConfig();
      const locationText = [vehicleRow.area, vehicleRow.city].filter(Boolean).join(', ');
      const title = `${vehicleRow.vehicle_name}${
        vehicleRow.vehicle_capacity ? ` (${vehicleRow.vehicle_capacity})` : ''
      }${locationText ? ` in ${locationText}` : ''} | ${vehicleRow.owner_name} – ${siteName}`;
      const description = vehicleRow.description
        ? `${vehicleRow.description} Book directly with ${vehicleRow.owner_name}${
            locationText ? ` in ${locationText}` : ''
          }.`
        : `${vehicleRow.vehicle_name} (${vehicleRow.vehicle_capacity}) available for rent${
            locationText ? ` in ${locationText}` : ''
          } via ${siteName}.`;
      const keywords = [
        vehicleRow.vehicle_name,
        vehicleRow.vehicle_capacity,
        vehicleRow.area,
        vehicleRow.city,
        vehicleRow.owner_name,
        siteName,
      ].filter(Boolean);

      const canonical = `/${vehicleRow.slug}`;
      const payload = {
        kind: 'VEHICLE',
        canonicalPath: canonical,
        redirectTo: caseMismatch ? canonical : null,
        isIndexable: true,
        listingCount: 1,
        vehicle: {
          ...vehicleRow,
          review_count: Number(vehicleRow.review_count || 0),
          avg_rating: vehicleRow.avg_rating !== null ? Number(vehicleRow.avg_rating) : null,
        },
        location: {
          state: vehicleRow.resolved_state_id
            ? {
                id: vehicleRow.resolved_state_id,
                name: vehicleRow.resolved_state_name,
                slug: vehicleRow.resolved_state_slug,
              }
            : null,
          city: vehicleRow.resolved_city_id
            ? {
                id: vehicleRow.resolved_city_id,
                name: vehicleRow.resolved_city_name,
                slug: vehicleRow.resolved_city_slug,
              }
            : vehicleRow.city
              ? { name: vehicleRow.city, slug: toSlug(vehicleRow.city) }
              : null,
          area: vehicleRow.resolved_area_id
            ? {
                id: vehicleRow.resolved_area_id,
                name: vehicleRow.resolved_area_name,
                slug: vehicleRow.resolved_area_slug,
              }
            : vehicleRow.area
              ? { name: vehicleRow.area, slug: toSlug(vehicleRow.area) }
              : null,
        },
        breadcrumbs: [
          ...(vehicleRow.resolved_state_slug && vehicleRow.resolved_city_slug
            ? [
                {
                  name: vehicleRow.resolved_state_name,
                  url: `/${vehicleRow.resolved_state_slug}`,
                },
                {
                  name: vehicleRow.resolved_city_name,
                  url: `/${vehicleRow.resolved_state_slug}/${vehicleRow.resolved_city_slug}`,
                },
              ]
            : []),
          { name: vehicleRow.vehicle_name, url: canonical },
        ],
        seo: {
          title,
          description,
          h1: `${vehicleRow.vehicle_name} in ${locationText || vehicleRow.city}`,
          canonicalPath: canonical,
          siteName,
          keywords,
        },
      };
      cachedSet(resolveCache, cacheKey, payload);
      return payload;
    }

    return { kind: 'NOT_FOUND' };
  }

  const findStateBySlug = async (slug) => {
    const [r] = await pool.query(
      "SELECT * FROM states WHERE slug = ? AND status = 'active' LIMIT 1",
      [slug]
    );
    return r[0] || null;
  };
  const findCityInState = async (stateId, slug) => {
    const [r] = await pool.query(
      "SELECT * FROM cities WHERE state_id = ? AND slug = ? AND status = 'active' LIMIT 1",
      [stateId, slug]
    );
    return r[0] || null;
  };
  const findAnyCityBySlug = async (slug) => {
    const [r] = await pool.query(
      `SELECT c.*, s.id AS s_id, s.name AS s_name, s.slug AS s_slug, s.is_indexable AS s_is_indexable
       FROM cities c
       INNER JOIN states s ON s.id = c.state_id
       WHERE c.slug = ? AND c.status = 'active' AND s.status = 'active'
       LIMIT 1`,
      [slug]
    );
    if (!r[0]) return { city: null, state: null };
    return {
      city: r[0],
      state: { id: r[0].s_id, name: r[0].s_name, slug: r[0].s_slug, is_indexable: r[0].s_is_indexable },
    };
  };
  const findArea = async (cityId, slug) => {
    const [r] = await pool.query(
      "SELECT * FROM areas WHERE city_id = ? AND slug = ? AND status = 'active' LIMIT 1",
      [cityId, slug]
    );
    return r[0] || null;
  };

  // CASE A: Vehicle-First URLs -> /:vehicleType/:state, /:vehicleType/:state/:city, /:vehicleType/:state/:city/:area
  if (seg1VehicleType) {
    if (segments.length === 2) {
      const targetState = await findStateBySlug(seg2);
      if (targetState) {
        const canonical = buildVehicleLocationPath(seg1VehicleType, targetState);
        const payload = await assembleResolvedPayload({
          kind: 'STATE_VEHICLE',
          state: targetState,
          vehicleType: seg1VehicleType,
          canonicalPath: canonical,
          redirectTo: seg1AliasMatch || caseMismatch ? canonical : null,
        });
        cachedSet(resolveCache, cacheKey, payload);
        return payload;
      }

      // Shortcut /:vehicleType/:city -> canonical /:vehicleType/:state/:city
      const { city: matchedCity, state: matchedState } = await findAnyCityBySlug(seg2);
      if (matchedCity && matchedState) {
        const canonical = buildVehicleLocationPath(seg1VehicleType, matchedState, matchedCity);
        const payload = await assembleResolvedPayload({
          kind: 'CITY_VEHICLE',
          state: matchedState,
          city: matchedCity,
          vehicleType: seg1VehicleType,
          canonicalPath: canonical,
          redirectTo: canonical,
        });
        cachedSet(resolveCache, cacheKey, payload);
        return payload;
      }
      return { kind: 'NOT_FOUND' };
    }

    if (segments.length === 3) {
      const targetState = await findStateBySlug(seg2);
      if (targetState) {
        const targetCity = await findCityInState(targetState.id, seg3);
        if (targetCity) {
          const canonical = buildVehicleLocationPath(seg1VehicleType, targetState, targetCity);
          const payload = await assembleResolvedPayload({
            kind: 'CITY_VEHICLE',
            state: targetState,
            city: targetCity,
            vehicleType: seg1VehicleType,
            canonicalPath: canonical,
            redirectTo: seg1AliasMatch || caseMismatch ? canonical : null,
          });
          cachedSet(resolveCache, cacheKey, payload);
          return payload;
        }
      }

      // Shortcut /:vehicleType/:city/:area -> canonical /:vehicleType/:state/:city/:area
      const { city: matchedCity, state: matchedState } = await findAnyCityBySlug(seg2);
      if (matchedCity && matchedState) {
        const matchedArea = await findArea(matchedCity.id, seg3);
        if (matchedArea) {
          const canonical = buildVehicleLocationPath(
            seg1VehicleType,
            matchedState,
            matchedCity,
            matchedArea
          );
          const payload = await assembleResolvedPayload({
            kind: 'AREA_VEHICLE',
            state: matchedState,
            city: matchedCity,
            area: matchedArea,
            vehicleType: seg1VehicleType,
            canonicalPath: canonical,
            redirectTo: canonical,
          });
          cachedSet(resolveCache, cacheKey, payload);
          return payload;
        }
      }
      return { kind: 'NOT_FOUND' };
    }

    if (segments.length === 4) {
      const targetState = await findStateBySlug(seg2);
      const targetCity = targetState ? await findCityInState(targetState.id, seg3) : null;
      const targetArea = targetCity ? await findArea(targetCity.id, seg4) : null;
      if (targetState && targetCity && targetArea) {
        const canonical = buildVehicleLocationPath(
          seg1VehicleType,
          targetState,
          targetCity,
          targetArea
        );
        const payload = await assembleResolvedPayload({
          kind: 'AREA_VEHICLE',
          state: targetState,
          city: targetCity,
          area: targetArea,
          vehicleType: seg1VehicleType,
          canonicalPath: canonical,
          redirectTo: seg1AliasMatch || caseMismatch ? canonical : null,
        });
        cachedSet(resolveCache, cacheKey, payload);
        return payload;
      }
      return { kind: 'NOT_FOUND' };
    }
  }

  // CASE B: Location URLs (/:state/:city, /:state/:city/:area) & clean redirect for legacy /:state/.../:vt
  if (!state) return { kind: 'NOT_FOUND' };

  if (segments.length === 2) {
    const city = await findCityInState(state.id, seg2);
    if (city) {
      const canonical = buildCityBasePath(state, city);
      const payload = await assembleResolvedPayload({
        kind: 'CITY',
        state,
        city,
        canonicalPath: canonical,
        redirectTo: caseMismatch ? canonical : null,
      });
      cachedSet(resolveCache, cacheKey, payload);
      return payload;
    }

    const { vehicleType } = await findVehicleTypeBySlugSegment(seg2);
    if (vehicleType) {
      const canonical = buildVehicleLocationPath(vehicleType, state);
      return { kind: 'REDIRECT', redirectTo: canonical };
    }
    return { kind: 'NOT_FOUND' };
  }

  if (segments.length === 3) {
    const city = await findCityInState(state.id, seg2);
    if (city) {
      const area = await findArea(city.id, seg3);
      if (area) {
        const canonical = buildAreaBasePath(state, city, area);
        const payload = await assembleResolvedPayload({
          kind: 'AREA',
          state,
          city,
          area,
          canonicalPath: canonical,
          redirectTo: caseMismatch ? canonical : null,
        });
        cachedSet(resolveCache, cacheKey, payload);
        return payload;
      }

      const { vehicleType } = await findVehicleTypeBySlugSegment(seg3);
      if (vehicleType) {
        const canonical = buildVehicleLocationPath(vehicleType, state, city);
        return { kind: 'REDIRECT', redirectTo: canonical };
      }
    }
    return { kind: 'NOT_FOUND' };
  }

  const city = await findCityInState(state.id, seg2);
  const area = city ? await findArea(city.id, seg3) : null;
  if (city && area) {
    const { vehicleType } = await findVehicleTypeBySlugSegment(seg4);
    if (vehicleType) {
      const canonical = buildVehicleLocationPath(vehicleType, state, city, area);
      return { kind: 'REDIRECT', redirectTo: canonical };
    }
  }

  return { kind: 'NOT_FOUND' };
}

/* ================================
   DYNAMIC FOOTER CONTEXT (State -> City -> Area)
================================ */

async function getDynamicFooterContext({
  stateSlug = '',
  citySlug = '',
  areaSlug = '',
  visitorState = '',
  visitorCity = '',
  visitorArea = '',
  scope = 'detail',
} = {}) {
  const isHomeScope = scope === 'home';
  const cacheKey = [
    stateSlug,
    citySlug,
    areaSlug,
    visitorState,
    visitorCity,
    visitorArea,
    isHomeScope ? 'home' : 'detail',
  ].join('|');
  const cached = cachedGet(footerCache, cacheKey);
  if (cached) return cached;

  const { footerSeoConfig } = await getSeoGlobalConfig();
  if (!footerSeoConfig.enabled) {
    return { enabled: false, sections: [] };
  }

  const [states] = await pool.query(
    "SELECT * FROM states WHERE status = 'active' AND is_indexable = 1 ORDER BY display_order ASC, name ASC"
  );
  const defaultState =
    states.find((s) => s.slug === toSlug(footerSeoConfig.defaultStateSlug)) ||
    states[0] ||
    null;

  let resolvedState = null;
  let resolvedCity = null;
  let resolvedArea = null;

  const effectiveStateInput = stateSlug || visitorState;
  const effectiveCityInput = citySlug || visitorCity;
  const effectiveAreaInput = areaSlug || visitorArea;

  if (effectiveStateInput) {
    const stSlug = toSlug(effectiveStateInput);
    resolvedState =
      states.find(
        (s) => s.slug === stSlug || s.name.toLowerCase() === effectiveStateInput.trim().toLowerCase()
      ) || null;
  }

  if (effectiveCityInput) {
    const ctSlug = toSlug(effectiveCityInput);
    const ctLower = effectiveCityInput.trim().toLowerCase();
    const [cr] = await pool.query(
      resolvedState
        ? "SELECT * FROM cities WHERE state_id = ? AND (slug = ? OR LOWER(name) = ?) AND status = 'active' LIMIT 1"
        : "SELECT * FROM cities WHERE (slug = ? OR LOWER(name) = ?) AND status = 'active' LIMIT 1",
      resolvedState ? [resolvedState.id, ctSlug, ctLower] : [ctSlug, ctLower]
    );
    resolvedCity = cr[0] || null;
    if (resolvedCity && !resolvedState) {
      resolvedState = states.find((s) => Number(s.id) === Number(resolvedCity.state_id)) || defaultState;
    }
  }

  if (!resolvedState) {
    resolvedState = defaultState;
  }

  if (resolvedCity && effectiveAreaInput) {
    const arSlug = toSlug(effectiveAreaInput);
    const arLower = effectiveAreaInput.trim().toLowerCase();
    const [ar] = await pool.query(
      "SELECT * FROM areas WHERE city_id = ? AND (slug = ? OR LOWER(name) = ?) AND status = 'active' LIMIT 1",
      [resolvedCity.id, arSlug, arLower]
    );
    resolvedArea = ar[0] || null;
  }

  const [vehicleTypes] = await pool.query(
    "SELECT id, name, slug FROM vehicle_types WHERE status = 'active' AND is_indexable = 1 ORDER BY sort_order ASC, name ASC"
  );

  const scopeBasePath =
    resolvedArea && resolvedCity && resolvedState
      ? buildAreaBasePath(resolvedState, resolvedCity, resolvedArea)
      : resolvedCity && resolvedState
        ? buildCityBasePath(resolvedState, resolvedCity)
        : resolvedState
          ? buildStateBasePath(resolvedState)
          : '';

  const hideEmpty = footerSeoConfig.hideEmptyLinks !== false;
  const activeHomeTemplates = (footerSeoConfig.homeKeywordTemplates || []).filter(
    (t) => t?.enabled !== false && t?.pattern
  );
  const activeLocationTemplates = (footerSeoConfig.keywordTemplates || []).filter(
    (t) => t?.enabled !== false && t?.pattern
  );

  const formatKeywordLabel = (pattern, vtName, locationName = '') =>
    String(pattern || '{category} near me')
      .replace(/\{category\}|\{vehicle\}|\{vehicle_name\}/gi, vtName)
      .replace(/\{location\}/gi, locationName || 'you')
      .replace(/\{state\}/gi, resolvedState?.name || locationName || 'you')
      .replace(/\{city\}/gi, resolvedCity?.name || locationName || 'you')
      .replace(/\{area\}/gi, resolvedArea?.name || resolvedCity?.name || locationName || 'you')
      .replace(/\s+/g, ' ')
      .trim();

  // Compute nearby areas in current resolved city
  let areaLinks = [];
  if (resolvedCity && resolvedState && footerSeoConfig.showAreasSection !== false) {
    const [areaRows] = await pool.query(
      "SELECT * FROM areas WHERE city_id = ? AND status = 'active' AND is_indexable = 1 ORDER BY display_order ASC, name ASC LIMIT 40",
      [resolvedCity.id]
    );
    for (const a of areaRows) {
      if (resolvedArea && Number(a.id) === Number(resolvedArea.id)) continue;
      const cnt = await countMatchingVehicles({
        state: resolvedState,
        city: resolvedCity,
        area: a,
      });
      if (hideEmpty && cnt === 0) continue;
      areaLinks.push({
        label: a.name,
        url: buildAreaBasePath(resolvedState, resolvedCity, a),
        count: cnt,
      });
      if (areaLinks.length >= Number(footerSeoConfig.maxAreaLinks || 15)) break;
    }
  }

  // Compute other cities in the SAME state (based on current city/state)
  let otherCityLinks = [];
  if (resolvedState && footerSeoConfig.showCitiesSection !== false) {
    const [cityRows] = await pool.query(
      "SELECT * FROM cities WHERE state_id = ? AND status = 'active' AND is_indexable = 1 ORDER BY is_popular DESC, display_order ASC, name ASC LIMIT 40",
      [resolvedState.id]
    );
    for (const c of cityRows) {
      if (resolvedCity && Number(c.id) === Number(resolvedCity.id)) continue;
      const cnt = await countMatchingVehicles({ state: resolvedState, city: c });
      if (hideEmpty && cnt === 0) continue;
      otherCityLinks.push({
        label: c.name,
        url: buildCityBasePath(resolvedState, c),
        count: cnt,
      });
      if (otherCityLinks.length >= Number(footerSeoConfig.maxCityLinks || 15)) break;
    }
  }

  const expandKeywordLinks = ({
    itemsList = [],
    patterns = [],
    maxCount = 12,
    locationName = '',
    seenLabels = new Set(),
  }) => {
    const out = [];
    if (!itemsList.length || !patterns.length) return out;
    for (const tpl of patterns) {
      for (const item of itemsList) {
        const label = formatKeywordLabel(tpl.pattern, item.name, locationName);
        const key = label.toLowerCase();
        if (!label || seenLabels.has(key)) continue;
        seenLabels.add(key);
        out.push({ label, url: item.url, count: item.count });
        if (out.length >= maxCount) return out;
      }
    }
    return out;
  };

  if (isHomeScope) {
    const sections = [];

    // If visitor's current city is known (e.g. Surat, Gujarat), show nearby areas in that city first!
    if (resolvedCity && areaLinks.length > 0) {
      sections.push({
        key: 'areas',
        title: `Nearby areas in ${resolvedCity.name}`,
        items: areaLinks,
      });
    }

    // Show other cities in that same state!
    if (otherCityLinks.length > 0 && resolvedState) {
      sections.push({
        key: 'cities',
        title: resolvedCity
          ? `Other cities in ${resolvedState.name}`
          : `Explore cities in ${resolvedState.name}`,
        items: otherCityLinks,
      });
    } else if (footerSeoConfig.showStatesSection !== false && states.length > 0) {
      const stateItems = [];
      for (const st of states.slice(0, Number(footerSeoConfig.maxStateLinks || 12))) {
        const cnt = await countMatchingVehicles({ state: st });
        if (hideEmpty && cnt === 0) continue;
        stateItems.push({ label: st.name, url: buildStateBasePath(st), count: cnt });
      }
      if (stateItems.length > 0) {
        sections.push({
          key: 'states',
          title: 'Explore states',
          items: stateItems,
        });
      }
    }

    let popularSearches = [];
    if (footerSeoConfig.showPopularSearchesSection !== false && resolvedState) {
      const locName = resolvedArea?.name || resolvedCity?.name || resolvedState?.name || '';
      const activeCats = [];
      for (const vt of vehicleTypes) {
        if (!vt.slug) continue;
        const cnt = await countMatchingVehicles({
          state: resolvedState,
          city: resolvedCity,
          area: resolvedArea,
          vehicleType: vt,
        });
        if (hideEmpty && cnt === 0) continue;
        activeCats.push({
          name: vt.name,
          url: buildVehicleLocationPath(vt, resolvedState, resolvedCity, resolvedArea),
          count: cnt,
        });
      }
      const patternsToUse = activeHomeTemplates.length
        ? activeHomeTemplates
        : [{ pattern: 'Best {category} near me' }];
      const maxLinks = Number(footerSeoConfig.maxPopularSearchLinks || 12);
      const seenLabels = new Set();
      popularSearches = expandKeywordLinks({
        itemsList: activeCats,
        patterns: patternsToUse,
        maxCount: maxLinks,
        locationName: locName,
        seenLabels,
      });

      // If area had very few matches, supplement with parent city categories using location templates
      if (resolvedArea && resolvedCity && popularSearches.length < maxLinks) {
        const cityCats = [];
        for (const vt of vehicleTypes) {
          if (!vt.slug) continue;
          const cnt = await countMatchingVehicles({
            state: resolvedState,
            city: resolvedCity,
            vehicleType: vt,
          });
          if (hideEmpty && cnt === 0) continue;
          cityCats.push({
            name: vt.name,
            url: buildVehicleLocationPath(vt, resolvedState, resolvedCity),
            count: cnt,
          });
        }
        const extra = expandKeywordLinks({
          itemsList: cityCats,
          patterns: activeLocationTemplates.length ? activeLocationTemplates : patternsToUse,
          maxCount: maxLinks - popularSearches.length,
          locationName: resolvedCity.name,
          seenLabels,
        });
        popularSearches = [...popularSearches, ...extra];
      }
    }

    if (popularSearches.length > 0) {
      sections.push({
        key: 'popular_searches',
        title: resolvedCity
          ? `Popular searches in ${resolvedCity.name}`
          : 'Popular searches near me',
        items: popularSearches,
      });
    }

    const res = {
      enabled: true,
      scope: 'home',
      heading: footerSeoConfig.heading || 'Explore Options Near Me',
      sections,
    };
    cachedSet(footerCache, cacheKey, res, 10 * 60 * 1000);
    return res;
  }

  // Detail / Location Page Footer
  const vehicleTypeLinks = [];
  if (footerSeoConfig.showVehicleTypesSection !== false && scopeBasePath) {
    for (const vt of vehicleTypes) {
      if (!vt.slug) continue;
      const cnt = await countMatchingVehicles({
        state: resolvedState,
        city: resolvedCity,
        area: resolvedArea,
        vehicleType: vt,
      });
      if (hideEmpty && cnt === 0) continue;
      vehicleTypeLinks.push({
        label: `${vt.name} near me`,
        name: vt.name,
        url: buildVehicleLocationPath(vt, resolvedState, resolvedCity, resolvedArea),
        count: cnt,
      });
      if (vehicleTypeLinks.length >= Number(footerSeoConfig.maxVehicleTypeLinks || 18)) break;
    }
  }

  let popularSearchLinks = [];
  if (footerSeoConfig.showPopularSearchesSection !== false && resolvedState) {
    const maxLinks = Number(footerSeoConfig.maxPopularSearchLinks || 12);
    const activeLocName = resolvedArea?.name || resolvedCity?.name || resolvedState?.name || '';
    const patternsToUse = activeLocationTemplates.length
      ? activeLocationTemplates
      : [{ pattern: 'Best {category} in {location}' }];
    const seenLabels = new Set();

    popularSearchLinks = expandKeywordLinks({
      itemsList: vehicleTypeLinks,
      patterns: patternsToUse,
      maxCount: maxLinks,
      locationName: activeLocName,
      seenLabels,
    });

    // When on an Area page with few matching categories, also include City-level keyword searches up to maxCount
    if (resolvedArea && resolvedCity && popularSearchLinks.length < maxLinks) {
      const cityCats = [];
      for (const vt of vehicleTypes) {
        if (!vt.slug) continue;
        const cnt = await countMatchingVehicles({
          state: resolvedState,
          city: resolvedCity,
          vehicleType: vt,
        });
        if (hideEmpty && cnt === 0) continue;
        cityCats.push({
          name: vt.name,
          url: buildVehicleLocationPath(vt, resolvedState, resolvedCity),
          count: cnt,
        });
      }
      const extra = expandKeywordLinks({
        itemsList: cityCats,
        patterns: patternsToUse,
        maxCount: maxLinks - popularSearchLinks.length,
        locationName: resolvedCity.name,
        seenLabels,
      });
      popularSearchLinks = [...popularSearchLinks, ...extra];
    }
  }

  const sectionsMap = {
    vehicle_types: {
      key: 'vehicle_types',
      title: resolvedCity
        ? `Popular vehicle rentals in ${resolvedArea?.name || resolvedCity.name}`
        : 'Popular vehicle rentals near me',
      items: vehicleTypeLinks,
    },
    areas: {
      key: 'areas',
      title: resolvedCity ? `Nearby areas in ${resolvedCity.name}` : 'Explore Areas',
      items: areaLinks,
    },
    cities: {
      key: 'cities',
      title:
        resolvedCity && resolvedState
          ? `Other cities in ${resolvedState.name}`
          : resolvedState
            ? `Explore cities in ${resolvedState.name}`
            : 'Explore Cities',
      items: otherCityLinks,
    },
    popular_searches: {
      key: 'popular_searches',
      title: resolvedCity ? `Popular searches in ${resolvedCity.name}` : 'Popular local searches',
      items: popularSearchLinks,
    },
  };

  const orderedKeys = ['vehicle_types', 'areas', 'cities', 'popular_searches'];
  const sections = orderedKeys.map((k) => sectionsMap[k]).filter((s) => s && s.items.length > 0);
  const res = {
    enabled: true,
    scope: 'detail',
    heading: footerSeoConfig.heading || 'Explore Options Near Me',
    sections,
  };

  cachedSet(footerCache, cacheKey, res, 10 * 60 * 1000);
  return res;
}

/* ================================
   ADMIN DASHBOARD & HIERARCHY CRUD (State -> City -> Area)
================================ */

async function getAdminLocationDashboard() {
  const [[states], [cities], [areas], [ruleCountRows], config] = await Promise.all([
    pool.query('SELECT * FROM states ORDER BY display_order ASC, name ASC'),
    pool.query('SELECT * FROM cities ORDER BY is_popular DESC, display_order ASC, name ASC'),
    pool.query('SELECT * FROM areas ORDER BY display_order ASC, name ASC'),
    pool.query(
      'SELECT COUNT(*) AS cnt FROM seo_landing_rules WHERE is_active = 1 AND is_indexable = 1 AND listing_count_cache > 0'
    ),
    getSeoGlobalConfig(),
  ]);

  const areasByCityId = new Map();
  for (const area of areas) {
    const k = Number(area.city_id);
    if (!areasByCityId.has(k)) areasByCityId.set(k, []);
    areasByCityId.get(k).push({
      ...area,
      isActive: area.status === 'active',
      isIndexable: Boolean(area.is_indexable),
    });
  }

  const enrichedStates = await Promise.all(
    states.map(async (state) => {
      const stateCities = await Promise.all(
        cities
          .filter((c) => Number(c.state_id) === Number(state.id))
          .map(async (c) => {
            const vehicleCount = await countMatchingVehicles({ state, city: c });
            return {
              ...c,
              isPopular: Boolean(c.is_popular),
              isActive: c.status === 'active',
              isIndexable: Boolean(c.is_indexable),
              areas: areasByCityId.get(Number(c.id)) || [],
              _count: { vehicles: vehicleCount },
            };
          })
      );

      const stateVehicleCount = await countMatchingVehicles({ state });

      return {
        ...state,
        isActive: state.status === 'active',
        isIndexable: Boolean(state.is_indexable),
        cities: stateCities,
        _count: { vehicles: stateVehicleCount },
      };
    })
  );

  return {
    stats: {
      adminManaged: {
        states: states.length,
        cities: cities.length,
        areas: areas.length,
      },
      sitemapEligibleLocationUrls: Number(ruleCountRows[0]?.cnt || 0),
    },
    states: enrichedStates,
    templates: config.templates,
    footerSeoConfig: config.footerSeoConfig,
  };
}

async function upsertAdminState(id, body = {}) {
  const cleanName = String(body.name || '').trim();
  const cleanSlug = toSlug(body.slug || cleanName);
  const isActive = body.isActive !== undefined ? (body.isActive ? 'active' : 'inactive') : 'active';
  const isIndexable = body.isIndexable !== undefined ? (body.isIndexable ? 1 : 0) : 1;

  if (id) {
    const [existing] = await pool.query('SELECT * FROM states WHERE id = ? LIMIT 1', [Number(id)]);
    if (!existing[0]) return null;
    await pool.query(
      'UPDATE states SET name = ?, slug = ?, status = ?, is_indexable = ? WHERE id = ?',
      [
        cleanName || existing[0].name,
        cleanSlug || existing[0].slug,
        body.isActive !== undefined ? isActive : existing[0].status,
        body.isIndexable !== undefined ? isIndexable : existing[0].is_indexable,
        Number(id),
      ]
    );
    const [rows] = await pool.query('SELECT * FROM states WHERE id = ? LIMIT 1', [Number(id)]);
    return rows[0];
  }

  const [res] = await pool.query(
    'INSERT INTO states (name, slug, status, is_indexable) VALUES (?, ?, ?, ?)',
    [cleanName, cleanSlug, isActive, isIndexable]
  );
  const [rows] = await pool.query('SELECT * FROM states WHERE id = ? LIMIT 1', [res.insertId]);
  return rows[0];
}

async function deleteAdminState(id) {
  const [res] = await pool.query('DELETE FROM states WHERE id = ?', [Number(id)]);
  return res.affectedRows > 0;
}

async function upsertAdminCity(id, body = {}) {
  const cleanName = String(body.name || '').trim();
  const cleanSlug = toSlug(body.slug || cleanName);
  const stateId = Number(body.stateId || body.state_id || 0) || null;
  const isPopular = body.isPopular !== undefined ? (body.isPopular ? 1 : 0) : 0;
  const isActive = body.isActive !== undefined ? (body.isActive ? 'active' : 'inactive') : 'active';
  const isIndexable = body.isIndexable !== undefined ? (body.isIndexable ? 1 : 0) : 1;

  if (id) {
    const [existing] = await pool.query('SELECT * FROM cities WHERE id = ? LIMIT 1', [Number(id)]);
    if (!existing[0]) return null;
    await pool.query(
      'UPDATE cities SET state_id = ?, name = ?, slug = ?, is_popular = ?, status = ?, is_indexable = ? WHERE id = ?',
      [
        stateId || existing[0].state_id,
        cleanName || existing[0].name,
        cleanSlug || existing[0].slug,
        body.isPopular !== undefined ? isPopular : existing[0].is_popular,
        body.isActive !== undefined ? isActive : existing[0].status,
        body.isIndexable !== undefined ? isIndexable : existing[0].is_indexable,
        Number(id),
      ]
    );
    const [rows] = await pool.query('SELECT * FROM cities WHERE id = ? LIMIT 1', [Number(id)]);
    return rows[0];
  }

  const [res] = await pool.query(
    'INSERT INTO cities (state_id, name, slug, is_popular, status, is_indexable) VALUES (?, ?, ?, ?, ?, ?)',
    [stateId, cleanName, cleanSlug, isPopular, isActive, isIndexable]
  );
  const [rows] = await pool.query('SELECT * FROM cities WHERE id = ? LIMIT 1', [res.insertId]);
  return rows[0];
}

async function deleteAdminCity(id) {
  const [res] = await pool.query('DELETE FROM cities WHERE id = ?', [Number(id)]);
  return res.affectedRows > 0;
}

async function upsertAdminArea(id, body = {}) {
  const cleanName = String(body.name || '').trim();
  const cleanSlug = toSlug(body.slug || cleanName);
  const cityId = Number(body.cityId || body.city_id || 0) || null;
  const isActive = body.isActive !== undefined ? (body.isActive ? 'active' : 'inactive') : 'active';
  const isIndexable = body.isIndexable !== undefined ? (body.isIndexable ? 1 : 0) : 1;

  let resolvedStateId = null;
  if (cityId) {
    const [cRows] = await pool.query('SELECT state_id FROM cities WHERE id = ? LIMIT 1', [cityId]);
    resolvedStateId = cRows[0]?.state_id || null;
  }

  if (id) {
    const [existing] = await pool.query('SELECT * FROM areas WHERE id = ? LIMIT 1', [Number(id)]);
    if (!existing[0]) return null;
    await pool.query(
      'UPDATE areas SET state_id = ?, city_id = ?, name = ?, slug = ?, status = ?, is_indexable = ? WHERE id = ?',
      [
        resolvedStateId !== null ? resolvedStateId : existing[0].state_id,
        cityId || existing[0].city_id,
        cleanName || existing[0].name,
        cleanSlug || existing[0].slug,
        body.isActive !== undefined ? isActive : existing[0].status,
        body.isIndexable !== undefined ? isIndexable : existing[0].is_indexable,
        Number(id),
      ]
    );
    const [rows] = await pool.query('SELECT * FROM areas WHERE id = ? LIMIT 1', [Number(id)]);
    return rows[0];
  }

  const [res] = await pool.query(
    'INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable) VALUES (?, ?, ?, ?, ?, ?)',
    [resolvedStateId, cityId, cleanName, cleanSlug, isActive, isIndexable]
  );
  const [rows] = await pool.query('SELECT * FROM areas WHERE id = ? LIMIT 1', [res.insertId]);
  return rows[0];
}

async function deleteAdminArea(id) {
  const [res] = await pool.query('DELETE FROM areas WHERE id = ?', [Number(id)]);
  return res.affectedRows > 0;
}

async function listIndexableProgrammaticSitemapUrls() {
  const [rows] = await pool.query(
    `SELECT canonical_path, page_type, updated_at
     FROM seo_landing_rules
     WHERE is_active = 1 AND is_indexable = 1 AND listing_count_cache > 0
     ORDER BY listing_count_cache DESC, canonical_path ASC`
  );
  return rows.map((row) => ({
    url_path: row.canonical_path,
    updated_at: row.updated_at,
    priority:
      row.page_type === 'CITY' || row.page_type === 'STATE'
        ? '0.85'
        : row.page_type === 'AREA' || row.page_type === 'CITY_VEHICLE'
          ? '0.80'
          : '0.75',
  }));
}

module.exports = {
  FOOTER_SEO_DEFAULTS,
  SEO_TEMPLATE_DEFAULTS,
  invalidateSeoCaches,
  isSitemapDirty,
  markSitemapClean,
  buildStateBasePath,
  buildCityBasePath,
  buildAreaBasePath,
  getSeoGlobalConfig,
  saveGlobalSeoConfig,
  syncSeoCountsAndLinks,
  refreshAllSeoLandingCounts,
  resolveDynamicPath,
  getDynamicFooterContext,
  getAdminLocationDashboard,
  upsertAdminState,
  deleteAdminState,
  upsertAdminCity,
  deleteAdminCity,
  upsertAdminArea,
  deleteAdminArea,
  listIndexableProgrammaticSitemapUrls,
};
