import { VEHICLE_IMAGES } from '../constants/images';

export function formatPhoneLink(mobileNumber) {
  if (!mobileNumber) return '#';
  return `tel:${mobileNumber.replace(/\s+/g, '')}`;
}

export function formatLocation(area, city) {
  return [area, city].filter(Boolean).join(', ') || 'Surat, Gujarat';
}

export function getFallbackVehicleImage(vehicleType = '') {
  const normalized = String(vehicleType).toLowerCase();
  if (normalized.includes('traveller') || normalized.includes('urbania')) {
    return VEHICLE_IMAGES.traveller;
  }
  if (normalized.includes('pickup') || normalized.includes('14') || normalized.includes('17')) {
    return VEHICLE_IMAGES.pickup;
  }
  return VEHICLE_IMAGES.mini;
}
