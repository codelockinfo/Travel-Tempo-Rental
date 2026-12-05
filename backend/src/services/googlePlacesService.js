const env = require('../config/env');

const PLACES_BASE_URL = 'https://places.googleapis.com/v1';
const CACHE_TTL_MS = 5 * 60 * 1000;
const DETAILS_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const autocompleteCache = new Map();
const searchCache = new Map();
const placeDetailsCache = new Map();

const RELEVANT_KEYWORDS = [
  'tempo',
  'traveller',
  'traveler',
  'tata ace',
  'chota hathi',
  'mini truck',
  'pickup',
  'goods',
  'cargo',
  'transport',
  'shifting',
  'packers',
  'movers',
  'carrier',
  'rental',
  'eicher',
  'bolero',
  'logistics',
];

function getApiKey() {
  const key = env.google.placesApiKey || env.google.mapsApiKey;
  if (!key) {
    const err = new Error(
      'Google Places API key is not configured. Set GOOGLE_PLACES_API_KEY in backend/.env.'
    );
    err.code = 'GOOGLE_API_KEY_MISSING';
    err.statusCode = 503;
    throw err;
  }
  return key;
}

function getCached(cache, key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function setCached(cache, key, value, ttlMs = CACHE_TTL_MS) {
  if (cache.size > 200) {
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  if (
    lat1 === null ||
    lon1 === null ||
    lat2 === null ||
    lon2 === null ||
    Number.isNaN(Number(lat1)) ||
    Number.isNaN(Number(lon1)) ||
    Number.isNaN(Number(lat2)) ||
    Number.isNaN(Number(lon2))
  ) {
    return null;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(Number(lat2) - Number(lat1));
  const dLon = toRad(Number(lon2) - Number(lon1));
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(Number(lat1))) *
      Math.cos(toRad(Number(lat2))) *
      Math.sin(dLon / 2) ** 2;
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function extractAddressComponent(components = [], types = []) {
  const found = components.find((c) =>
    Array.isArray(c.types) && types.some((t) => c.types.includes(t))
  );
  return found ? found.longText || found.shortText || '' : '';
}

function isRelevantTempoBusiness(place) {
  const name = (place.displayName?.text || '').toLowerCase();
  const primaryType = (place.primaryTypeDisplayName?.text || '').toLowerCase();
  const types = Array.isArray(place.types) ? place.types.join(' ').toLowerCase() : '';
  const combined = `${name} ${primaryType} ${types}`;
  return RELEVANT_KEYWORDS.some((kw) => combined.includes(kw));
}

async function autocompleteLocations({ input, sessionToken = '' }) {
  const cleanInput = String(input || '').trim();
  if (cleanInput.length < 2) return [];

  const apiKey = getApiKey();
  const cacheKey = `${cleanInput.toLowerCase()}`;
  const cached = getCached(autocompleteCache, cacheKey);
  if (cached) return cached;

  const body = {
    input: cleanInput,
    includedRegionCodes: ['in'],
    languageCode: 'en',
  };
  if (sessionToken) {
    body.sessionToken = sessionToken;
  }

  const res = await fetchWithTimeout(`${PLACES_BASE_URL}/places:autocomplete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`Google Places Autocomplete error (${res.status}): ${errText}`);
    err.statusCode = 502;
    throw err;
  }

  const data = await res.json();
  const suggestions = (data.suggestions || [])
    .map((item) => item.placePrediction)
    .filter(Boolean)
    .map((pred) => ({
      placeId: pred.placeId,
      mainText: pred.structuredFormat?.mainText?.text || pred.text?.text || '',
      secondaryText: pred.structuredFormat?.secondaryText?.text || '',
      fullText: pred.text?.text || '',
      matchedSubstrings: pred.structuredFormat?.mainText?.matches || [],
    }));

  setCached(autocompleteCache, cacheKey, suggestions);
  return suggestions;
}

async function getPlaceDetails({ placeId, sessionToken = '' }) {
  const apiKey = getApiKey();
  const url = new URL(`${PLACES_BASE_URL}/places/${encodeURIComponent(placeId)}`);
  if (sessionToken) {
    url.searchParams.set('sessionToken', sessionToken);
  }

  const res = await fetchWithTimeout(url.toString(), {
    method: 'GET',
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'id,displayName,formattedAddress,location,addressComponents',
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`Google Place Details error (${res.status}): ${errText}`);
    err.statusCode = 502;
    throw err;
  }

  const place = await res.json();
  const components = place.addressComponents || [];

  const area =
    extractAddressComponent(components, ['sublocality_level_1', 'sublocality', 'neighborhood']) ||
    '';
  const city =
    extractAddressComponent(components, ['locality', 'administrative_area_level_2']) ||
    place.displayName?.text ||
    '';
  const state = extractAddressComponent(components, ['administrative_area_level_1']) || '';
  const country = extractAddressComponent(components, ['country']) || 'India';

  return {
    placeId: place.id,
    name: place.displayName?.text || city || area,
    formattedAddress: place.formattedAddress || '',
    area,
    city,
    state,
    country,
    latitude: place.location?.latitude ?? null,
    longitude: place.location?.longitude ?? null,
  };
}

function buildSearchQueries({ city = '', area = '' }) {
  const cleanArea = String(area || '').trim();
  const cleanCity = String(city || '').trim();
  const locationLabel = [cleanArea, cleanCity].filter(Boolean).join(', ') || 'Gujarat, India';

  if (cleanArea && cleanCity) {
    return [
      `Tempo rental in ${cleanArea}, ${cleanCity}`,
      `Mini tempo rental in ${cleanArea}, ${cleanCity}`,
      `Goods transport service near ${cleanArea}, ${cleanCity}`,
    ];
  }

  return [
    `Tempo rental in ${locationLabel}`,
    `Mini tempo rental in ${locationLabel}`,
    `Tata Ace rental in ${locationLabel}`,
    `Pickup truck rental in ${locationLabel}`,
    `Goods transport tempo service in ${locationLabel}`,
  ];
}

async function runTextSearch({ textQuery, latitude, longitude, radiusKm, apiKey }) {
  const body = {
    textQuery,
    regionCode: 'IN',
    languageCode: 'en',
    maxResultCount: 10,
  };

  if (latitude !== null && longitude !== null && !Number.isNaN(Number(latitude))) {
    body.locationBias = {
      circle: {
        center: { latitude: Number(latitude), longitude: Number(longitude) },
        radius: Math.min(Math.max(Number(radiusKm) || 15, 1), 50) * 1000,
      },
    };
  }

  const res = await fetchWithTimeout(`${PLACES_BASE_URL}/places:searchText`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': [
        'places.id',
        'places.displayName',
        'places.formattedAddress',
        'places.location',
        'places.rating',
        'places.userRatingCount',
        'places.nationalPhoneNumber',
        'places.internationalPhoneNumber',
        'places.googleMapsUri',
        'places.photos',
        'places.types',
        'places.primaryTypeDisplayName',
      ].join(','),
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`Google Text Search error (${res.status}): ${errText}`);
    err.statusCode = 502;
    throw err;
  }

  const data = await res.json();
  return data.places || [];
}

async function searchTempoRentals({
  city = '',
  area = '',
  latitude = null,
  longitude = null,
  radiusKm = 15,
}) {
  const apiKey = getApiKey();
  const cacheKey = JSON.stringify({
    city: city.toLowerCase(),
    area: area.toLowerCase(),
    lat: latitude ? Number(latitude).toFixed(2) : null,
    lng: longitude ? Number(longitude).toFixed(2) : null,
    radiusKm,
  });

  const cached = getCached(searchCache, cacheKey);
  if (cached) return cached;

  const queries = buildSearchQueries({ city, area });
  const settled = await Promise.allSettled(
    queries.map((textQuery) =>
      runTextSearch({ textQuery, latitude, longitude, radiusKm, apiKey })
    )
  );

  const uniqueById = new Map();
  for (const result of settled) {
    if (result.status !== 'fulfilled') continue;
    for (const place of result.value) {
      if (!place.id || uniqueById.has(place.id)) continue;
      if (!isRelevantTempoBusiness(place)) continue;

      const placeLat = place.location?.latitude ?? null;
      const placeLng = place.location?.longitude ?? null;
      const distanceKm = haversineDistanceKm(latitude, longitude, placeLat, placeLng);

      const firstPhotoName = place.photos?.[0]?.name || null;

      uniqueById.set(place.id, {
        id: place.id,
        source: 'google_places',
        businessName: place.displayName?.text || '',
        categoryLabel: place.primaryTypeDisplayName?.text || null,
        address: place.formattedAddress || '',
        phoneNumber: place.internationalPhoneNumber || place.nationalPhoneNumber || null,
        rating: typeof place.rating === 'number' ? place.rating : null,
        reviewCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : null,
        latitude: placeLat,
        longitude: placeLng,
        distanceKm,
        photoName: firstPhotoName,
        googleMapsUri: place.googleMapsUri || null,
      });
    }
  }

  const list = Array.from(uniqueById.values()).sort((a, b) => {
    if (a.distanceKm !== null && b.distanceKm !== null) {
      return a.distanceKm - b.distanceKm;
    }
    return (b.rating || 0) - (a.rating || 0);
  });

  setCached(searchCache, cacheKey, list);
  return list;
}

async function fetchPlacePhoto(photoName, maxWidthPx = 500) {
  const apiKey = getApiKey();
  const safeWidth = Math.min(Math.max(Number(maxWidthPx) || 500, 100), 1200);
  const url = `${PLACES_BASE_URL}/${photoName}/media?maxWidthPx=${safeWidth}`;
  const res = await fetchWithTimeout(url, {
    method: 'GET',
    headers: { 'X-Goog-Api-Key': apiKey },
  });
  if (!res.ok) {
    const err = new Error(`Failed to fetch place photo (${res.status})`);
    err.statusCode = res.status;
    throw err;
  }
  return res;
}

async function getTempoPlaceDetails(placeId) {
  const cleanId = String(placeId || '').trim();
  if (!cleanId) {
    const err = new Error('Valid placeId is required');
    err.statusCode = 400;
    throw err;
  }

  const cached = getCached(placeDetailsCache, cleanId);
  if (cached) return cached;

  const apiKey = getApiKey();
  const url = `${PLACES_BASE_URL}/places/${encodeURIComponent(cleanId)}`;
  const res = await fetchWithTimeout(url, {
    method: 'GET',
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': [
        'id',
        'displayName',
        'formattedAddress',
        'location',
        'rating',
        'userRatingCount',
        'nationalPhoneNumber',
        'internationalPhoneNumber',
        'googleMapsUri',
        'photos',
        'primaryTypeDisplayName',
        'regularOpeningHours',
        'websiteUri',
        'reviews',
      ].join(','),
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`Google Place Details error (${res.status}): ${errText}`);
    err.statusCode = res.status === 404 ? 404 : 502;
    throw err;
  }

  const place = await res.json();
  const photoNames = Array.isArray(place.photos)
    ? place.photos.slice(0, 6).map((p) => p?.name).filter(Boolean)
    : [];

  const details = {
    id: place.id || cleanId,
    source: 'google_places',
    businessName: place.displayName?.text || '',
    categoryLabel: place.primaryTypeDisplayName?.text || null,
    address: place.formattedAddress || '',
    phoneNumber: place.internationalPhoneNumber || place.nationalPhoneNumber || null,
    rating: typeof place.rating === 'number' ? place.rating : null,
    reviewCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : null,
    latitude: place.location?.latitude ?? null,
    longitude: place.location?.longitude ?? null,
    photoName: photoNames[0] || null,
    photoNames,
    googleMapsUri: place.googleMapsUri || null,
    websiteUri: place.websiteUri || null,
    openingHours: Array.isArray(place.regularOpeningHours?.weekdayDescriptions)
      ? place.regularOpeningHours.weekdayDescriptions
      : [],
    openNow:
      typeof place.regularOpeningHours?.openNow === 'boolean'
        ? place.regularOpeningHours.openNow
        : null,
    reviews: Array.isArray(place.reviews)
      ? place.reviews.slice(0, 6).map((r, idx) => ({
          id: `${cleanId}-rev-${idx}`,
          reviewerName: r.authorAttribution?.displayName || 'Google User',
          rating: Number(r.rating || 5),
          comment: r.text?.text || r.originalText?.text || '',
          dateLabel: r.relativePublishTimeDescription || '',
        }))
      : [],
  };

  setCached(placeDetailsCache, cleanId, details, DETAILS_CACHE_TTL_MS);
  return details;
}

module.exports = {
  autocompleteLocations,
  getPlaceDetails,
  getTempoPlaceDetails,
  searchTempoRentals,
  fetchPlacePhoto,
  haversineDistanceKm,
};
