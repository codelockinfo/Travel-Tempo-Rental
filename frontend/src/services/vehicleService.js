import apiClient from './apiClient';
import { APP_CONFIG } from '../constants/appConfig';
import { VEHICLE_IMAGES } from '../constants/images';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

function resolvePhotoUrl(photo) {
  if (!photo || typeof photo !== 'string') return VEHICLE_IMAGES.mini;
  if (photo.startsWith('http') || photo.startsWith('data:')) return photo;
  if (photo.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${photo}`;
  return photo;
}

export function normalizeVehicle(row, currentMerchantId = null) {
  let rawPhotos = [];
  if (Array.isArray(row.vehicle_photos)) {
    rawPhotos = row.vehicle_photos;
  } else if (typeof row.vehicle_photos === 'string' && row.vehicle_photos.trim()) {
    try {
      rawPhotos = JSON.parse(row.vehicle_photos);
    } catch {
      rawPhotos = [];
    }
  }

  const photos = rawPhotos.length
    ? rawPhotos.map(resolvePhotoUrl)
    : [VEHICLE_IMAGES.mini];

  let availableFor = [];
  if (Array.isArray(row.available_for)) {
    availableFor = row.available_for.filter(Boolean);
  } else if (typeof row.available_for === 'string' && row.available_for.trim()) {
    try {
      const parsed = JSON.parse(row.available_for);
      availableFor = Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
      availableFor = row.available_for
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  return {
    id: row.id,
    slug: row.slug || '',
    merchantId: row.merchant_id,
    ownerName: row.owner_name || 'Tempo Owner',
    ownerEmail: row.owner_email || '',
    vehicleName: row.vehicle_name || '',
    vehicleType: row.vehicle_name || '',
    vehicleCapacity: row.vehicle_capacity,
    availableFor,
    description: row.description || '',
    rentalFor: availableFor.length > 0 ? availableFor.join(', ') : row.description || 'Goods & Shifting',
    mobileNumber: row.owner_mobile || '',
    area: row.area || 'Adajan',
    city: row.city || 'Surat',
    address: row.address || `${row.area || ''}, ${row.city || 'Surat'}`.replace(/^,\s*/, ''),
    distanceKm: row.distance_km || 2,
    rating: row.avg_rating !== null && row.avg_rating !== undefined ? Number(row.avg_rating) : 5.0,
    reviewCount: Number(row.review_count || 0),
    verified: true,
    status: row.status === 'inactive' ? 'Inactive' : 'Active',
    photos,
    isMine: currentMerchantId ? Number(row.merchant_id) === Number(currentMerchantId) : false,
  };
}

export async function fetchPublicVehicles(params = {}) {
  return apiClient.get('/vehicles', { params });
}

export async function fetchMyVehicles() {
  return apiClient.get('/vehicles/my');
}

export async function createVehicleApi(payload) {
  return apiClient.post('/vehicles', payload);
}

export async function updateVehicleApi(id, payload) {
  return apiClient.put(`/vehicles/${id}`, payload);
}

export async function deleteVehicleApi(id) {
  return apiClient.delete(`/vehicles/${id}`);
}

export function getVehicleDetailPath(vehicle) {
  if (!vehicle) return '/nearby';
  if (vehicle.slug) {
    return `/${String(vehicle.slug).replace(/^\/+/, '')}`;
  }
  const namePart = String(vehicle.vehicleName || vehicle.vehicle_name || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const cityPart = String(vehicle.city || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (namePart && cityPart) {
    return `/${namePart}-${cityPart}`;
  }
  return vehicle.id ? `/tempo/${vehicle.id}` : '/nearby';
}

export function resolveCallSourceLabel(pathname = '') {
  if (pathname === '/') return 'Home Page';
  if (pathname.startsWith('/nearby')) return 'Nearby Tempos';
  if (pathname.startsWith('/tempo/') || /^\/[^/]+-[^/]+$/.test(pathname)) return 'Tempo Details';
  return pathname || 'Website';
}

export function trackCallNowClick(vehicleId, source = 'Website') {
  if (!vehicleId) return;
  try {
    const token = localStorage.getItem('merchant_token');
    const url = `${APP_CONFIG.apiBaseUrl}/vehicles/${vehicleId}/call-click`;
    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ source }),
      keepalive: true,
    }).catch(() => {
      // Never block phone dialer if tracking request fails
    });
  } catch {
    // Ignore client tracking errors
  }
}
