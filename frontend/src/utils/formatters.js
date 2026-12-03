export function formatPhoneLink(mobileNumber) {
  if (!mobileNumber) return '#';
  return `tel:${mobileNumber.replace(/\s+/g, '')}`;
}

export function formatLocation(area, city) {
  return [area, city].filter(Boolean).join(', ') || 'Surat, Gujarat';
}
