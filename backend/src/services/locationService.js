const { pool } = require('../config/db');
const googlePlacesService = require('./googlePlacesService');

// Curated popular localities per city so any major city shows 7 nearby areas with zero API cost.
const CITY_AREA_FALLBACKS = {
  surat: ['Adajan', 'Udhna', 'Varachha', 'Katargam', 'Vesu', 'Piplod', 'Pandesara', 'Althan', 'Athwa', 'Dindoli'],
  ahmedabad: ['Satellite', 'Maninagar', 'Bopal', 'Navrangpura', 'Prahlad Nagar', 'Gota', 'Vastrapur', 'Naroda', 'Chandkheda', 'Thaltej'],
  vadodara: ['Alkapuri', 'Manjalpur', 'Karelibaug', 'Gotri', 'Akota', 'Waghodia Road', 'Makarpura', 'Fatehgunj', 'Sayajigunj', 'Vasna'],
  rajkot: ['Kalawad Road', 'University Road', 'Yagnik Road', '150 Feet Ring Road', 'Gondal Road', 'Mavdi', 'Kotecha Chowk', 'Raiya Road', 'Bhaktinagar', 'Nana Mava'],
  navsari: ['Lunsikui', 'Vijalpor', 'Kabilpore', 'Eru', 'Chhapra Road', 'Station Road', 'Grid Road', 'Jalalpore', 'Dandi Road', 'Gandevi Road'],
  vapi: ['GIDC Phase 2', 'GIDC Phase 1', 'Chala', 'Gunjan', 'Chanod', 'Dungra', 'Koparli Road', 'Imran Nagar', 'Balitha', 'Vapi Town'],
  valsad: ['Tithal Road', 'Halar', 'Abrama', 'Pardi', 'Dharampur Road', 'Nanawada', 'Mograwadi', 'GIDC Gundlav', 'Atul', 'Chhipwad'],
  bharuch: ['Zadeshwar', 'Bholav', 'Station Road', 'GIDC Ankleshwar', 'Narmada Chokdi', 'Maktampur', 'Shaktinath', 'College Road', 'Dahej Bypass', 'Tavara'],
  ankleshwar: ['GIDC Estate', 'Valia Road', 'Station Road', 'Bharuch Naka', 'Piraman', 'Gadkhol', 'Kosamdi', 'Sanjali', 'Kapodara', 'Andada'],
  gandhinagar: ['Sector 21', 'Sector 16', 'Kudasan', 'Sargasan', 'Infocity', 'Koba', 'Adalaj', 'Chiloda', 'Sector 11', 'Randesan'],
  bhavnagar: ['Waghawadi Road', 'Kaliabid', 'Ghogha Circle', 'Hill Drive', 'Chitra GIDC', 'Sidsar', 'Nilambaug', 'Takhteshwar', 'Kumbharwada', 'Subhashnagar'],
  jamnagar: ['Patel Colony', 'Park Colony', 'Digjam Circle', 'Indira Marg', 'Khambhalia Gate', 'Udyognagar', 'Ranjit Nagar', 'Dared GIDC', 'Gulabnagar', 'bedi Bandar'],
  junagadh: ['Moti Baug', 'Zanzarda Road', 'Kalva Chowk', 'Timbavadi', 'Joshipura', 'Majevadi Gate', 'Talav Gate', 'Madhuram', 'GIDC', 'Bhavnath'],
  anand: ['Vidyanagar', 'Vallabh Vidyanagar', 'Station Road', 'Ganesh Chokdi', 'Karamsad', 'Borsad Chokdi', 'Lambhvel', 'Mogri', 'Bakrol', 'Chikhodra'],
  nadiad: ['Santram Road', 'College Road', 'Petlad Road', 'Piplag', 'Dabhan', 'Uttarsanda', 'Vaniyavad', 'Manjipura', 'Mahagujarat', 'Kanjari'],
  mehsana: ['Modhera Cross Road', 'Radhanpur Road', 'Nagulpura', 'GIDC', 'Toranwali Mata', 'Highway Circle', 'Dediyasan', 'Palavasna', 'T.B. Road', 'Somnath Chowk'],
  morbi: ['Sanala Road', 'Ravapar Road', 'Wankaner Highway', 'Trajpar', 'Lakhdhirpur Road', 'Mahendranagar', 'Pipaliya', 'Umiya Circle', 'Kandla Bypass', 'GIDC'],
  mumbai: ['Andheri', 'Bandra', 'Borivali', 'Dadar', 'Goregaon', 'Powai', 'Kurla', 'Chembur', 'Malad', 'Mulund'],
  pune: ['Kothrud', 'Hinjewadi', 'Wakad', 'Viman Nagar', 'Baner', 'Hadapsar', 'Kharadi', 'Shivajinagar', 'Pimpri', 'Chinchwad'],
  delhi: ['Rohini', 'Dwarka', 'Saket', 'Lajpat Nagar', 'Karol Bagh', 'Janakpuri', 'Pitampura', 'Vasant Kunj', 'Mayur Vihar', 'Okhla'],
  bengaluru: ['Whitefield', 'Koramangala', 'Indiranagar', 'Electronic City', 'Jayanagar', 'Yelahanka', 'Hebbal', 'Marathahalli', 'HSR Layout', 'Rajajinagar'],
  jaipur: ['Vaishali Nagar', 'Malviya Nagar', 'Mansarovar', 'C-Scheme', 'Jagatpura', 'Raja Park', 'Tonk Road', 'Sodala', 'Jhotwara', 'Sanganer'],
  indore: ['Vijay Nagar', 'Palasia', 'Bhawarkua', 'Rau', 'Rajwada', 'Sudama Nagar', 'Annapurna', 'Nipania', 'Banganga', 'Dewas Naka'],
};

const CITY_ALIASES = {
  ahemdabad: 'ahmedabad',
  ahmdabad: 'ahmedabad',
  ahemadabad: 'ahmedabad',
  amdavad: 'ahmedabad',
  baroda: 'vadodara',
  vadodra: 'vadodara',
  bombay: 'mumbai',
  bangalore: 'bengaluru',
  poona: 'pune',
  surath: 'surat',
  vappi: 'vapi',
  rajkote: 'rajkot',
};

function levenshtein(a = '', b = '') {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function resolveCanonicalCityKey(rawKey = '', knownCityNames = []) {
  if (!rawKey) return '';
  if (CITY_ALIASES[rawKey]) return CITY_ALIASES[rawKey];

  const allCandidates = Array.from(
    new Set([
      ...Object.keys(CITY_AREA_FALLBACKS),
      ...knownCityNames.map((n) => normalizeCityKey(n)).filter(Boolean),
    ])
  );

  if (allCandidates.includes(rawKey)) return rawKey;

  let bestKey = '';
  let bestDist = Infinity;
  for (const candidate of allCandidates) {
    const dist = levenshtein(rawKey, candidate);
    const maxAllowed = candidate.length >= 6 ? 2 : 1;
    if (dist <= maxAllowed && dist < bestDist) {
      bestDist = dist;
      bestKey = candidate;
    }
  }
  return bestKey || rawKey;
}

function haversineKm(lat1, lon1, lat2, lon2) {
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
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function normalizeCityKey(raw = '') {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function formatTitleCase(text = '') {
  return String(text || '')
    .trim()
    .replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
}

async function autocomplete({ input, sessionToken }) {
  return googlePlacesService.autocompleteLocations({ input, sessionToken });
}

async function selectLocation({ placeId, sessionToken, manualLocation }) {
  if (placeId) {
    return googlePlacesService.getPlaceDetails({ placeId, sessionToken });
  }

  if (manualLocation && manualLocation.city) {
    return {
      placeId: null,
      name: manualLocation.name || manualLocation.city,
      formattedAddress: manualLocation.formattedAddress || manualLocation.city,
      area: manualLocation.area || '',
      city: manualLocation.city,
      state: manualLocation.state || '',
      country: manualLocation.country || 'India',
      latitude: manualLocation.latitude ?? null,
      longitude: manualLocation.longitude ?? null,
    };
  }

  const err = new Error('placeId or manualLocation is required');
  err.statusCode = 400;
  throw err;
}

async function getNearbyAreas({
  city = '',
  area = '',
  lat = null,
  lng = null,
  limit = 7,
} = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 7, 1), 15);
  let targetCity = String(city || '').trim();
  const currentArea = String(area || '').trim();
  const currentAreaLower = currentArea.toLowerCase();
  const hasCoords =
    lat !== null &&
    lng !== null &&
    String(lat).trim() !== '' &&
    String(lng).trim() !== '' &&
    !Number.isNaN(Number(lat)) &&
    !Number.isNaN(Number(lng));

  // If city wasn't specified or matches an area name, try resolving its city from DB areas.
  if (!targetCity && currentArea) {
    const [matchedAreaCity] = await pool.query(
      `SELECT c.name AS city_name
       FROM areas a
       INNER JOIN cities c ON c.id = a.city_id
       WHERE LOWER(a.name) = ? AND a.status = 'active'
       LIMIT 1`,
      [currentAreaLower]
    );
    if (matchedAreaCity[0]?.city_name) {
      targetCity = matchedAreaCity[0].city_name;
    }
  }

  if (!targetCity) {
    targetCity = 'Surat';
  }

  const [allCitiesRows] = await pool
    .query("SELECT name FROM cities WHERE status = 'active'")
    .catch(() => [[]]);
  const rawCityKey = normalizeCityKey(targetCity);
  const cityKey = resolveCanonicalCityKey(
    rawCityKey,
    (allCitiesRows || []).map((r) => r.name)
  );
  const resolvedDisplayCity = formatTitleCase(cityKey || targetCity);
  const citySlug = cityKey.replace(/[^a-z0-9]+/g, '-');

  const [adminAreaRows, vehicleAreaRows, merchantAreaRows] = await Promise.all([
    pool
      .query(
        `SELECT a.name
         FROM areas a
         INNER JOIN cities c ON c.id = a.city_id
         WHERE a.status = 'active'
           AND (LOWER(c.name) = ? OR c.slug = ? OR LOWER(c.name) LIKE ?)
         ORDER BY a.display_order ASC, a.name ASC`,
        [cityKey, citySlug, `%${cityKey}%`]
      )
      .then(([rows]) => rows)
      .catch(() => []),
    pool
      .query(
        `SELECT TRIM(v.area) AS name, v.latitude, v.longitude
         FROM vehicles v
         INNER JOIN merchants m ON m.id = v.merchant_id
         WHERE v.status = 'active'
           AND m.status = 'active'
           AND v.area IS NOT NULL
           AND TRIM(v.area) <> ''
           AND (LOWER(v.city) = ? OR LOWER(v.city) LIKE ?)`,
        [cityKey, `%${cityKey}%`]
      )
      .then(([rows]) => rows)
      .catch(() => []),
    pool
      .query(
        `SELECT DISTINCT TRIM(area) AS name
         FROM merchants
         WHERE status = 'active'
           AND area IS NOT NULL
           AND TRIM(area) <> ''
           AND (LOWER(city) = ? OR LOWER(city) LIKE ?)`,
        [cityKey, `%${cityKey}%`]
      )
      .then(([rows]) => rows)
      .catch(() => []),
  ]);

  // Sort vehicle areas by distance to current coordinates when available
  const sortedVehicleRows = [...vehicleAreaRows];
  if (hasCoords) {
    sortedVehicleRows.sort((a, b) => {
      const distA = haversineKm(lat, lng, a.latitude, a.longitude);
      const distB = haversineKm(lat, lng, b.latitude, b.longitude);
      if (distA === null && distB === null) return 0;
      if (distA === null) return 1;
      if (distB === null) return -1;
      return distA - distB;
    });
  }

  const seen = new Set();
  const collected = [];

  const pushCandidate = (rawName) => {
    const clean = String(rawName || '').trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    if (lower === 'all areas' || lower === cityKey) return;
    if (currentAreaLower && lower === currentAreaLower) return;
    if (seen.has(lower)) return;
    seen.add(lower);
    collected.push(formatTitleCase(clean));
  };

  for (const row of adminAreaRows) pushCandidate(row.name);
  for (const row of sortedVehicleRows) pushCandidate(row.name);
  for (const row of merchantAreaRows) pushCandidate(row.name);

  const curatedKey = Object.keys(CITY_AREA_FALLBACKS).find(
    (k) => k === cityKey || cityKey.includes(k) || k.includes(cityKey)
  );
  if (curatedKey) {
    for (const name of CITY_AREA_FALLBACKS[curatedKey]) {
      pushCandidate(name);
    }
  }

  // If still fewer than safeLimit and coordinates are available, check nearest vehicle areas within 60km
  if (collected.length < safeLimit && hasCoords) {
    const [nearbyVehicleAreas] = await pool
      .query(
        `SELECT TRIM(v.area) AS name, v.latitude, v.longitude
         FROM vehicles v
         INNER JOIN merchants m ON m.id = v.merchant_id
         WHERE v.status = 'active'
           AND m.status = 'active'
           AND v.area IS NOT NULL
           AND TRIM(v.area) <> ''
           AND v.latitude IS NOT NULL
           AND v.longitude IS NOT NULL`
      )
      .catch(() => [[]]);
    const withDist = (nearbyVehicleAreas || [])
      .map((row) => ({ name: row.name, dist: haversineKm(lat, lng, row.latitude, row.longitude) }))
      .filter((row) => row.dist !== null && row.dist <= 60)
      .sort((a, b) => a.dist - b.dist);
    for (const row of withDist) {
      pushCandidate(row.name);
      if (collected.length >= safeLimit) break;
    }
  }

  // If still fewer than safeLimit and currentArea was excluded, allow currentArea at the end
  if (collected.length < safeLimit && currentArea && !seen.has(currentAreaLower)) {
    collected.push(formatTitleCase(currentArea));
  }

  return {
    city: resolvedDisplayCity,
    areas: collected.slice(0, safeLimit),
  };
}

module.exports = {
  autocomplete,
  selectLocation,
  getNearbyAreas,
};
