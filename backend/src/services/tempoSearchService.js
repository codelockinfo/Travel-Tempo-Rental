const { pool } = require('../config/db');
const env = require('../config/env');
const googlePlacesService = require('./googlePlacesService');

async function searchDatabaseVehicles({
  city = '',
  area = '',
  latitude = null,
  longitude = null,
  radiusKm = 15,
  vehicleType = '',
  minRating = 0,
  query = '',
}) {
  const cleanCity = String(city || '').trim();
  const cleanArea = String(area || '').trim();
  const cleanType = String(vehicleType || '').trim();
  const cleanQuery = String(query || '').trim();
  const safeRadius = Math.min(Math.max(Number(radiusKm) || env.search.defaultRadiusKm, 1), 100);
  const hasCoords =
    latitude !== null &&
    longitude !== null &&
    latitude !== '' &&
    longitude !== '' &&
    !Number.isNaN(Number(latitude)) &&
    !Number.isNaN(Number(longitude));

  const conditions = [`m.status = 'active'`, `v.status = 'active'`];
  const params = [];

  if (cleanType && cleanType.toLowerCase() !== 'all') {
    conditions.push('LOWER(v.vehicle_name) = ?');
    params.push(cleanType.toLowerCase());
  }

  if (cleanQuery) {
    const like = `%${cleanQuery}%`;
    conditions.push(
      '(v.vehicle_name LIKE ? OR v.area LIKE ? OR v.city LIKE ? OR v.address LIKE ? OR m.name LIKE ?)'
    );
    params.push(like, like, like, like, like);
  }

  if (hasCoords) {
    const latNum = Number(latitude);
    const lngNum = Number(longitude);
    const cityFallback = cleanCity ? `LOWER(v.city) LIKE ?` : '1=0';
    if (cleanCity) {
      params.push(`%${cleanCity.toLowerCase()}%`);
    }
    const areaFallback = cleanArea ? `OR LOWER(v.area) LIKE ? OR LOWER(v.address) LIKE ?` : '';
    if (cleanArea) {
      params.push(`%${cleanArea.toLowerCase()}%`, `%${cleanArea.toLowerCase()}%`);
    }

    conditions.push(`(
      (v.latitude IS NOT NULL AND v.longitude IS NOT NULL AND
        (6371 * ACOS(LEAST(1,
          COS(RADIANS(?)) * COS(RADIANS(v.latitude)) * COS(RADIANS(v.longitude) - RADIANS(?)) +
          SIN(RADIANS(?)) * SIN(RADIANS(v.latitude))
        ))) <= ?
      )
      OR (v.latitude IS NULL AND (${cityFallback} ${areaFallback}))
    )`);
    // Note: params for Haversine need to come before cityFallback in SQL order!
  } else if (cleanCity || cleanArea) {
    const locParts = [];
    if (cleanCity) {
      locParts.push('LOWER(v.city) LIKE ?');
      params.push(`%${cleanCity.toLowerCase()}%`);
    }
    if (cleanArea) {
      locParts.push('LOWER(v.area) LIKE ? OR LOWER(v.address) LIKE ?');
      params.push(`%${cleanArea.toLowerCase()}%`, `%${cleanArea.toLowerCase()}%`);
    }
    conditions.push(`(${locParts.join(' OR ')})`);
  }

  // Rebuild params cleanly when hasCoords is true so placeholder order matches SQL exactly
  const finalParams = [];
  const finalConditions = [`m.status = 'active'`, `v.status = 'active'`];

  if (cleanType && cleanType.toLowerCase() !== 'all') {
    finalConditions.push('LOWER(v.vehicle_name) = ?');
    finalParams.push(cleanType.toLowerCase());
  }

  if (cleanQuery) {
    const like = `%${cleanQuery.toLowerCase()}%`;
    finalConditions.push(
      `(LOWER(v.vehicle_name) LIKE ? OR LOWER(v.vehicle_type) LIKE ? OR LOWER(v.area) LIKE ? OR LOWER(v.city) LIKE ? OR LOWER(v.address) LIKE ? OR LOWER(m.name) LIKE ? OR LOWER(COALESCE(m.email, '')) LIKE ? OR LOWER(COALESCE(CAST(v.available_for AS CHAR), '')) LIKE ?)`
    );
    finalParams.push(like, like, like, like, like, like, like, like);
  }

  if (hasCoords) {
    const latNum = Number(latitude);
    const lngNum = Number(longitude);
    const fallbackChecks = [];
    const fallbackParams = [];

    if (cleanCity) {
      const cityLike = `%${cleanCity.toLowerCase()}%`;
      fallbackChecks.push('(LOWER(v.city) LIKE ? OR LOWER(v.area) LIKE ? OR LOWER(v.address) LIKE ?)');
      fallbackParams.push(cityLike, cityLike, cityLike);
    }
    if (cleanArea) {
      const areaLike = `%${cleanArea.toLowerCase()}%`;
      fallbackChecks.push('(LOWER(v.area) LIKE ? OR LOWER(v.address) LIKE ?)');
      fallbackParams.push(areaLike, areaLike);
    }

    const fallbackSql = fallbackChecks.length ? fallbackChecks.join(' OR ') : '1=1';
    finalConditions.push(`(
      (v.latitude IS NOT NULL AND v.longitude IS NOT NULL AND
        (6371 * ACOS(LEAST(1,
          COS(RADIANS(?)) * COS(RADIANS(v.latitude)) * COS(RADIANS(v.longitude) - RADIANS(?)) +
          SIN(RADIANS(?)) * SIN(RADIANS(v.latitude))
        ))) <= ?
      )
      OR (v.latitude IS NULL AND (${fallbackSql}))
    )`);
    finalParams.push(latNum, lngNum, latNum, safeRadius, ...fallbackParams);
  } else if (cleanCity || cleanArea) {
    const locParts = [];
    if (cleanCity) {
      const cityLike = `%${cleanCity.toLowerCase()}%`;
      locParts.push('(LOWER(v.city) LIKE ? OR LOWER(v.area) LIKE ? OR LOWER(v.address) LIKE ?)');
      finalParams.push(cityLike, cityLike, cityLike);
    }
    if (cleanArea) {
      const areaLike = `%${cleanArea.toLowerCase()}%`;
      locParts.push('(LOWER(v.area) LIKE ? OR LOWER(v.address) LIKE ?)');
      finalParams.push(areaLike, areaLike);
    }
    finalConditions.push(`(${locParts.join(' OR ')})`);
  }

  const selectDistance = hasCoords
    ? `(CASE
         WHEN v.latitude IS NOT NULL AND v.longitude IS NOT NULL THEN
           ROUND(6371 * ACOS(LEAST(1,
             COS(RADIANS(?)) * COS(RADIANS(v.latitude)) * COS(RADIANS(v.longitude) - RADIANS(?)) +
             SIN(RADIANS(?)) * SIN(RADIANS(v.latitude))
           )), 1)
         ELSE NULL
       END) AS distance_km`
    : 'NULL AS distance_km';

  const selectParams = hasCoords ? [Number(latitude), Number(longitude), Number(latitude)] : [];

  const [rows] = await pool.query(
    `SELECT
       v.id,
       v.merchant_id,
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
       m.email AS owner_email,
       m.mobile_number AS owner_mobile,
       COUNT(r.id) AS review_count,
       ROUND(AVG(r.rating), 1) AS avg_rating,
       ${selectDistance}
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     LEFT JOIN reviews r ON r.vehicle_id = v.id AND r.status = 'approved'
     WHERE ${finalConditions.join(' AND ')}
     GROUP BY v.id`,
    [...selectParams, ...finalParams]
  );

  const minRatingNum = Number(minRating) || 0;

  const normalized = rows
    .map((row) => ({
      ...row,
      source: 'happy_traveller',
      review_count: Number(row.review_count || 0),
      avg_rating: row.avg_rating !== null ? Number(row.avg_rating) : null,
      distance_km: row.distance_km !== null ? Number(row.distance_km) : null,
    }))
    .filter((row) => {
      if (minRatingNum <= 0) return true;
      const effectiveRating = row.avg_rating !== null ? row.avg_rating : 5.0;
      return effectiveRating >= minRatingNum;
    })
    .sort((a, b) => {
      // 1. Exact selected area (or single-term area/city) match first
      const targetArea = (cleanArea || cleanCity).toLowerCase();
      if (targetArea) {
        const aExact = (a.area || '').toLowerCase() === targetArea ? 0 : 1;
        const bExact = (b.area || '').toLowerCase() === targetArea ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
      }
      // 2. Nearest distance
      if (a.distance_km !== null && b.distance_km !== null && a.distance_km !== b.distance_km) {
        return a.distance_km - b.distance_km;
      }
      if (a.distance_km !== null && b.distance_km === null) return -1;
      if (a.distance_km === null && b.distance_km !== null) return 1;
      // 3. Newest first
      return b.id - a.id;
    });

  return normalized;
}

async function searchTempos({
  city = '',
  area = '',
  latitude = null,
  longitude = null,
  radiusKm = 15,
  vehicleType = '',
  minRating = 0,
  query = '',
} = {}) {
  const safeRadius = Math.min(Math.max(Number(radiusKm) || env.search.defaultRadiusKm, 1), 100);
  const happyTravellerVehicles = await searchDatabaseVehicles({
    city,
    area,
    latitude,
    longitude,
    radiusKm: safeRadius,
    vehicleType,
    minRating,
    query,
  });

  let googleBusinesses = [];
  const googleStatus = {
    usedFallback: false,
    configured: Boolean(env.google.placesApiKey || env.google.mapsApiKey),
    error: null,
  };

  const hasLocationTarget = Boolean(
    String(city || '').trim() ||
      String(area || '').trim() ||
      (latitude !== null && longitude !== null && latitude !== '' && longitude !== '')
  );

  if (
    hasLocationTarget &&
    happyTravellerVehicles.length < env.search.minDbResultsBeforeFallback
  ) {
    googleStatus.usedFallback = true;
    try {
      const rawGoogle = await googlePlacesService.searchTempoRentals({
        city,
        area,
        latitude,
        longitude,
        radiusKm: safeRadius,
      });

      const minRatingNum = Number(minRating) || 0;
      const cleanQuery = String(query || '').trim().toLowerCase();

      googleBusinesses = rawGoogle.filter((biz) => {
        if (biz.distanceKm !== null && biz.distanceKm > safeRadius) return false;
        if (minRatingNum > 0 && (biz.rating === null || biz.rating < minRatingNum)) return false;
        if (cleanQuery) {
          const hit =
            biz.businessName.toLowerCase().includes(cleanQuery) ||
            biz.address.toLowerCase().includes(cleanQuery);
          if (!hit) return false;
        }
        return true;
      });
    } catch (err) {
      googleStatus.error = err.message;
      if (err.code === 'GOOGLE_API_KEY_MISSING') {
        googleStatus.configured = false;
      }
    }
  }

  return {
    location: {
      city: String(city || '').trim(),
      area: String(area || '').trim(),
      latitude: latitude !== null && latitude !== '' ? Number(latitude) : null,
      longitude: longitude !== null && longitude !== '' ? Number(longitude) : null,
      radiusKm: safeRadius,
    },
    counts: {
      happyTraveller: happyTravellerVehicles.length,
      googleBusinesses: googleBusinesses.length,
      total: happyTravellerVehicles.length + googleBusinesses.length,
    },
    happyTravellerVehicles,
    googleBusinesses,
    googleStatus,
  };
}

module.exports = {
  searchDatabaseVehicles,
  searchTempos,
};
