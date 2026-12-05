import { useState } from 'react';
import { Package, Plus, Truck, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppContext } from '../../context/AppContext';
import { translateVehicleType } from '../../i18n/i18n';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';
import { ImageUploader } from './ImageUploader';
import { OwnerInformationForm } from './OwnerInformationForm';

const OTHER_OPTION = 'Other';
const LETTERS_ONLY_NAME = /[^a-zA-Z\s.'-]/g;
const MOBILE_REGEX = /^[6-9]\d{9}$/;

const PRESET_AVAILABLE_FOR = [
  'Shipping',
  'Traveller',
  'Porter',
  'House Shifting',
  'Commercial Goods',
  'Group Travel',
];

function normalizeMobileDigits(raw = '') {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function VehicleForm({
  initialValues = null,
  onSubmit,
  submitLabel,
  layout = 'stack',
}) {
  const { t } = useTranslation();
  const resolvedSubmitLabel = submitLabel || t('addTempo.submitDetails');
  const { vehicleTypes, dbVehicleTypes } = useAppContext();
  const rawTypeOptions = [...vehicleTypes, OTHER_OPTION];
  const typeOptions = rawTypeOptions.map((opt) => ({
    value: opt,
    label: translateVehicleType(t, opt),
  }));

  const initialType = initialValues?.vehicleType || vehicleTypes[0] || OTHER_OPTION;
  const isCustomInitial = Boolean(
    initialType && initialType !== OTHER_OPTION && !vehicleTypes.includes(initialType)
  );
  const matchedInitialMeta = dbVehicleTypes.find(
    (vt) => vt.name.toLowerCase() === String(initialType).toLowerCase()
  );

  const [capacityEdited, setCapacityEdited] = useState(Boolean(initialValues?.vehicleCapacity));
  const [values, setValues] = useState({
    ownerName: String(initialValues?.ownerName || '').replace(LETTERS_ONLY_NAME, ''),
    mobileNumber: normalizeMobileDigits(initialValues?.mobileNumber || ''),
    address: initialValues?.address || '',
    vehicleType: isCustomInitial ? OTHER_OPTION : initialType,
    customVehicleType: isCustomInitial ? initialType : '',
    vehicleCapacity:
      initialValues?.vehicleCapacity || matchedInitialMeta?.default_capacity || '',
    description: initialValues?.description ?? initialValues?.rentalFor ?? '',
  });
  const [photos, setPhotos] = useState(initialValues?.photos || []);
  const [availableFor, setAvailableFor] = useState(
    Array.isArray(initialValues?.availableFor) ? initialValues.availableFor : []
  );
  const [customAvailableInput, setCustomAvailableInput] = useState('');
  const [errors, setErrors] = useState({});

  const toggleAvailableFor = (label) => {
    setAvailableFor((prev) => {
      const exists = prev.some((item) => item.toLowerCase() === label.toLowerCase());
      if (exists) {
        return prev.filter((item) => item.toLowerCase() !== label.toLowerCase());
      }
      return [...prev, label];
    });
  };

  const handleAddCustomAvailableFor = () => {
    const clean = customAvailableInput.trim();
    if (!clean || clean.length < 2) return;
    setAvailableFor((prev) => {
      if (prev.some((item) => item.toLowerCase() === clean.toLowerCase())) return prev;
      return [...prev, clean];
    });
    setCustomAvailableInput('');
  };

  const validateField = (field, rawVal, currentValues = values) => {
    const val = String(rawVal ?? '');
    if (field === 'ownerName') {
      const clean = val.trim();
      if (!clean) return t('validation.ownerNameRequired');
      if ((clean.match(/[a-zA-Z]/g) || []).length < 2) {
        return t('validation.merchantNameInvalid');
      }
      return '';
    }
    if (field === 'mobileNumber') {
      const digits = val.replace(/\D/g, '');
      if (!digits || !MOBILE_REGEX.test(digits)) {
        return t('validation.mobileRequired');
      }
      return '';
    }
    if (field === 'address') {
      const clean = val.trim();
      if (!clean) return t('validation.addressRequired');
      if (clean.length < 3) return t('validation.addressMinLength');
      return '';
    }
    if (field === 'customVehicleType') {
      if (currentValues.vehicleType !== OTHER_OPTION) return '';
      const clean = val.trim();
      if (!clean) return t('validation.customVehicleRequired');
      if ((clean.match(/[a-zA-Z0-9]/g) || []).length < 2) {
        return t('validation.customVehicleInvalid');
      }
      return '';
    }
    if (field === 'vehicleCapacity') {
      const clean = val.trim();
      if (!clean) return t('validation.capacityRequired');
      if ((clean.match(/[a-zA-Z0-9]/g) || []).length < 2) {
        return t('validation.capacityInvalid');
      }
      return '';
    }
    return '';
  };

  const handleBlur = (field) => {
    const msg = validateField(field, values[field]);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const handleChange = (field, val) => {
    let nextVal = val;
    if (field === 'ownerName') {
      nextVal = String(val || '').replace(LETTERS_ONLY_NAME, '');
    } else if (field === 'mobileNumber') {
      nextVal = String(val || '').replace(/\D/g, '').slice(0, 10);
    }

    if (field === 'vehicleCapacity') {
      setCapacityEdited(true);
    }

    if (field === 'vehicleType' && !capacityEdited) {
      const matched = dbVehicleTypes.find(
        (vt) => vt.name.toLowerCase() === String(nextVal).toLowerCase()
      );
      setValues((prev) => ({
        ...prev,
        vehicleType: nextVal,
        vehicleCapacity: matched?.default_capacity || '',
      }));
      if (matched?.default_capacity && errors.vehicleCapacity) {
        setErrors((prev) => ({ ...prev, vehicleCapacity: '' }));
      }
    } else {
      setValues((prev) => ({ ...prev, [field]: nextVal }));
    }

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {
      ownerName: validateField('ownerName', values.ownerName),
      mobileNumber: validateField('mobileNumber', values.mobileNumber),
      address: validateField('address', values.address),
      customVehicleType: validateField('customVehicleType', values.customVehicleType),
      vehicleCapacity: validateField('vehicleCapacity', values.vehicleCapacity),
    };
    const filtered = Object.fromEntries(
      Object.entries(next).filter(([, msg]) => Boolean(msg))
    );
    setErrors(filtered);
    return Object.keys(filtered).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    let finalVehicleType = values.vehicleType;
    if (values.vehicleType === OTHER_OPTION) {
      finalVehicleType = values.customVehicleType.trim();
    }

    onSubmit?.({
      ...values,
      ownerName: values.ownerName.trim(),
      mobileNumber: values.mobileNumber.replace(/\D/g, '').slice(0, 10),
      address: values.address.trim(),
      vehicleCapacity: values.vehicleCapacity.trim(),
      description: values.description.trim(),
      vehicleType: finalVehicleType,
      photos,
      availableFor,
    });
  };

  const customAddedTags = availableFor.filter(
    (item) => !PRESET_AVAILABLE_FOR.some((p) => p.toLowerCase() === item.toLowerCase())
  );

  const renderAvailableForField = () => (
    <div className="mb-3.5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-secondary">{t('addTempo.availableForLabel')}</span>
        {availableFor.length > 0 && (
          <span className="text-[11px] font-medium text-muted">
            {t('addTempo.selectedCount', { count: availableFor.length })}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESET_AVAILABLE_FOR.map((option) => {
          const active = availableFor.some((item) => item.toLowerCase() === option.toLowerCase());
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggleAvailableFor(option)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                active
                  ? 'border-primary bg-primary text-secondary shadow-sm'
                  : 'border-border-light bg-gray-50 text-muted hover:border-secondary hover:text-secondary'
              }`}
            >
              {active ? '✓ ' : '+ '}
              {t(`addTempo.presets.${option}`, { defaultValue: option })}
            </button>
          );
        })}

        {customAddedTags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full border border-primary bg-primary px-3 py-1 text-xs font-semibold text-secondary shadow-sm"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => toggleAvailableFor(tag)}
              aria-label={`Remove ${tag}`}
              className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-secondary/80 hover:text-secondary"
            >
              <X size={12} />
            </button>
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          maxLength={40}
          value={customAvailableInput}
          onChange={(e) => setCustomAvailableInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddCustomAvailableFor();
            }
          }}
          placeholder={t('addTempo.addCustomTypePlaceholder')}
          className="w-full flex-1 rounded-xl border-[1.5px] border-border-light bg-white px-3.5 py-2 text-xs text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="button"
          onClick={handleAddCustomAvailableFor}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-border-light bg-gray-50 px-3 py-2 text-xs font-semibold text-secondary transition hover:border-primary hover:bg-amber-50"
        >
          <Plus size={14} />
          {t('common.add')}
        </button>
      </div>
    </div>
  );

  if (layout === 'grid') {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col" noValidate>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Input
            id="ownerName"
            label={t('addTempo.ownerName')}
            required
            maxLength={60}
            placeholder={t('addTempo.ownerNamePlaceholder')}
            value={values.ownerName}
            onChange={(e) => handleChange('ownerName', e.target.value)}
            onBlur={() => handleBlur('ownerName')}
            error={errors.ownerName}
          />
          <Input
            id="mobileNumber"
            label={t('addTempo.mobileNumber')}
            required
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder={t('addTempo.mobileNumberPlaceholder')}
            value={values.mobileNumber}
            onChange={(e) => handleChange('mobileNumber', e.target.value)}
            onBlur={() => handleBlur('mobileNumber')}
            error={errors.mobileNumber}
          />
        </div>

        <div className="mb-3.5 flex flex-col gap-1.5">
          <label htmlFor="address" className="text-xs font-semibold text-secondary">
            {t('addTempo.address')} <span className="text-red-500">*</span>
          </label>
          <textarea
            id="address"
            rows={3}
            maxLength={250}
            placeholder={t('addTempo.addressPlaceholder')}
            value={values.address}
            onChange={(e) => handleChange('address', e.target.value)}
            onBlur={() => handleBlur('address')}
            className={`w-full rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-[13px] text-secondary transition focus:outline-none focus:ring-2 ${
              errors.address
                ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                : 'border-border-light focus:border-primary focus:ring-primary/20'
            }`}
          />
          {errors.address && (
            <span className="text-[11px] font-medium text-red-600">{errors.address}</span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Select
            id="vehicleType"
            label={t('addTempo.vehicleType')}
            required
            value={values.vehicleType}
            options={typeOptions}
            onChange={(e) => handleChange('vehicleType', e.target.value)}
          />
          <Input
            id="vehicleCapacity"
            label={t('addTempo.vehicleCapacity')}
            required
            maxLength={50}
            placeholder={t('addTempo.vehicleCapacityPlaceholder')}
            value={values.vehicleCapacity}
            onChange={(e) => handleChange('vehicleCapacity', e.target.value)}
            onBlur={() => handleBlur('vehicleCapacity')}
            error={errors.vehicleCapacity}
          />
        </div>

        {values.vehicleType === OTHER_OPTION && (
          <Input
            id="customVehicleType"
            label={t('addTempo.customVehicleType')}
            required
            maxLength={60}
            placeholder={t('addTempo.customVehicleTypePlaceholder')}
            icon={<Truck size={16} />}
            value={values.customVehicleType}
            onChange={(e) => handleChange('customVehicleType', e.target.value)}
            onBlur={() => handleBlur('customVehicleType')}
            error={errors.customVehicleType}
          />
        )}

        <ImageUploader
          images={photos}
          onChange={setPhotos}
          maxFiles={5}
          label={t('addTempo.tempoPhotosLabel')}
        />

        {renderAvailableForField()}

        <Button type="submit" variant="primary" size="lg" fullWidth>
          {resolvedSubmitLabel}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <OwnerInformationForm
        values={values}
        errors={errors}
        onChange={handleChange}
        onBlur={handleBlur}
      />

      <Select
        id="vehicleType"
        icon={<Truck size={16} />}
        value={values.vehicleType}
        options={typeOptions}
        onChange={(e) => handleChange('vehicleType', e.target.value)}
      />

      {values.vehicleType === OTHER_OPTION && (
        <Input
          id="customVehicleType"
          maxLength={60}
          placeholder={t('addTempo.customVehicleTypePlaceholder')}
          icon={<Truck size={16} />}
          value={values.customVehicleType}
          onChange={(e) => handleChange('customVehicleType', e.target.value)}
          onBlur={() => handleBlur('customVehicleType')}
          error={errors.customVehicleType}
        />
      )}

      <Input
        id="vehicleCapacity"
        maxLength={50}
        placeholder={t('addTempo.vehicleCapacityStackPlaceholder')}
        icon={<Package size={16} />}
        value={values.vehicleCapacity}
        onChange={(e) => handleChange('vehicleCapacity', e.target.value)}
        onBlur={() => handleBlur('vehicleCapacity')}
        error={errors.vehicleCapacity}
      />

      <Textarea
        id="vehicleDescription"
        placeholder="Description (e.g. House shifting, industrial cargo, outstation trips...)"
        maxLength={500}
        rows={3}
        className="!min-h-[84px]"
        value={values.description}
        onChange={(e) => handleChange('description', e.target.value)}
      />

      <ImageUploader
        images={photos}
        onChange={setPhotos}
        maxFiles={5}
        label={t('addTempo.uploadPhotoLabel')}
      />

      {renderAvailableForField()}

      <Button type="submit" variant="primary" size="lg" fullWidth>
        {resolvedSubmitLabel}
      </Button>
    </form>
  );
}
