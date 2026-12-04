import { useEffect, useState } from 'react';
import { AdminModal } from './AdminModal';
import { VehicleForm } from '../forms/VehicleForm';
import { APP_CONFIG } from '../../constants/appConfig';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

function parsePhotos(raw) {
  let list = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  }
  return list
    .filter((p) => typeof p === 'string' && p.trim())
    .map((p) => (p.startsWith('/uploads/') ? `${BACKEND_ORIGIN}${p}` : p));
}

function serializePhotosForApi(photos = []) {
  return photos.map((p) =>
    typeof p === 'string' && p.startsWith(`${BACKEND_ORIGIN}/uploads/`)
      ? p.slice(BACKEND_ORIGIN.length)
      : p
  );
}

function to10DigitMobile(mobile = '') {
  const digits = String(mobile).replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function TempoFormModal({ open, merchant, tempo = null, onClose, onSubmit }) {
  const isEdit = Boolean(tempo);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      setSubmitting(false);
    }
  }, [open, tempo]);

  if (!merchant) return null;

  const initialValues = isEdit
    ? {
        ownerName: merchant.name || '',
        mobileNumber: to10DigitMobile(merchant.mobile_number),
        address: tempo.address || merchant.address || '',
        vehicleType: tempo.vehicle_name || '',
        vehicleCapacity: tempo.vehicle_capacity || '',
        description: tempo.description || '',
        photos: parsePhotos(tempo.vehicle_photos),
      }
    : {
        ownerName: merchant.name || '',
        mobileNumber: to10DigitMobile(merchant.mobile_number),
        address: merchant.address || '',
        description: '',
      };

  const handleSubmit = async (formData) => {
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({
        vehicle_name: formData.vehicleType,
        vehicle_type: formData.vehicleType,
        vehicle_capacity: formData.vehicleCapacity,
        address: formData.address,
        city: tempo?.city || merchant.city || 'Surat',
        area: tempo?.area !== undefined ? tempo.area : merchant.area || null,
        description: formData.description?.trim() || 'Goods & Shifting',
        vehicle_photos: serializePhotosForApi(formData.photos || []),
      });
    } catch (err) {
      setError(err.message || 'Failed to save tempo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminModal
      open={open}
      onClose={() => !submitting && onClose()}
      title={isEdit ? 'Edit Tempo / Vehicle' : 'Add Tempo / Vehicle'}
      subtitle={
        isEdit
          ? `Update vehicle listing for ${merchant.name}`
          : `Add a new tempo under ${merchant.name} (same fields as frontend)`
      }
      maxWidth="max-w-lg"
    >
      {error && (
        <div className="mb-3.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <VehicleForm
        key={`${merchant.id}-${tempo?.id || 'new'}-${open}`}
        initialValues={initialValues}
        onSubmit={handleSubmit}
        submitLabel={submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Tempo'}
      />
    </AdminModal>
  );
}
