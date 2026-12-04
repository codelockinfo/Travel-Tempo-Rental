import { useState } from 'react';
import { Package, Truck } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';
import { ImageUploader } from './ImageUploader';
import { OwnerInformationForm } from './OwnerInformationForm';

const OTHER_OPTION = 'Other';

export function VehicleForm({
  initialValues = null,
  onSubmit,
  submitLabel = 'Submit Details',
  layout = 'stack',
}) {
  const { vehicleTypes, dbVehicleTypes } = useAppContext();
  const typeOptions = [...vehicleTypes, OTHER_OPTION];

  const initialType = initialValues?.vehicleType || vehicleTypes[0] || OTHER_OPTION;
  const isCustomInitial = Boolean(
    initialType && initialType !== OTHER_OPTION && !vehicleTypes.includes(initialType)
  );
  const matchedInitialMeta = dbVehicleTypes.find(
    (t) => t.name.toLowerCase() === String(initialType).toLowerCase()
  );

  const [capacityEdited, setCapacityEdited] = useState(Boolean(initialValues?.vehicleCapacity));
  const [values, setValues] = useState({
    ownerName: initialValues?.ownerName || '',
    mobileNumber: initialValues?.mobileNumber || '',
    address: initialValues?.address || '',
    vehicleType: isCustomInitial ? OTHER_OPTION : initialType,
    customVehicleType: isCustomInitial ? initialType : '',
    vehicleCapacity:
      initialValues?.vehicleCapacity || matchedInitialMeta?.default_capacity || '',
    description: initialValues?.description ?? initialValues?.rentalFor ?? '',
  });
  const [photos, setPhotos] = useState(initialValues?.photos || []);
  const [errors, setErrors] = useState({});

  const handleChange = (field, val) => {
    if (field === 'vehicleCapacity') {
      setCapacityEdited(true);
    }

    if (field === 'vehicleType' && !capacityEdited) {
      const matched = dbVehicleTypes.find(
        (t) => t.name.toLowerCase() === String(val).toLowerCase()
      );
      setValues((prev) => ({
        ...prev,
        vehicleType: val,
        vehicleCapacity: matched?.default_capacity || '',
      }));
    } else {
      setValues((prev) => ({ ...prev, [field]: val }));
    }

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!values.ownerName.trim()) next.ownerName = 'Owner name is required';
    if (!values.mobileNumber.trim() || values.mobileNumber.replace(/\D/g, '').length < 10) {
      next.mobileNumber = 'Valid 10-digit mobile number is required';
    }
    if (!values.address.trim()) next.address = 'Address is required';
    if (values.vehicleType === OTHER_OPTION && !values.customVehicleType.trim()) {
      next.customVehicleType = 'Please enter your vehicle type';
    }
    if (!values.vehicleCapacity.trim()) next.vehicleCapacity = 'Vehicle capacity is required';
    setErrors(next);
    return Object.keys(next).length === 0;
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
      vehicleType: finalVehicleType,
      photos,
    });
  };

  if (layout === 'grid') {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col">
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Input
            id="ownerName"
            label="Owner Name"
            placeholder="Your full name"
            value={values.ownerName}
            onChange={(e) => handleChange('ownerName', e.target.value)}
            error={errors.ownerName}
          />
          <Input
            id="mobileNumber"
            label="Mobile Number"
            type="tel"
            placeholder="10-digit mobile number"
            value={values.mobileNumber}
            onChange={(e) => handleChange('mobileNumber', e.target.value)}
            error={errors.mobileNumber}
          />
        </div>

        <div className="mb-3.5 flex flex-col gap-1.5">
          <label htmlFor="address" className="text-xs font-semibold text-secondary">
            Address
          </label>
          <textarea
            id="address"
            rows={3}
            placeholder="Street, area, city and PIN code"
            value={values.address}
            onChange={(e) => handleChange('address', e.target.value)}
            className="w-full rounded-xl border-[1.5px] border-border-light bg-white px-3.5 py-2.5 text-[13px] text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {errors.address && (
            <span className="text-[11px] font-medium text-red-600">{errors.address}</span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Select
            id="vehicleType"
            label="Vehicle Type"
            value={values.vehicleType}
            options={typeOptions}
            onChange={(e) => handleChange('vehicleType', e.target.value)}
          />
          <Input
            id="vehicleCapacity"
            label="Vehicle Capacity"
            placeholder="e.g. 750 Kg"
            value={values.vehicleCapacity}
            onChange={(e) => handleChange('vehicleCapacity', e.target.value)}
            error={errors.vehicleCapacity}
          />
        </div>

        {values.vehicleType === OTHER_OPTION && (
          <Input
            id="customVehicleType"
            label="Custom Vehicle Type"
            placeholder="Enter your vehicle (e.g. Bolero Pickup, Traveller)"
            icon={<Truck size={16} />}
            value={values.customVehicleType}
            onChange={(e) => handleChange('customVehicleType', e.target.value)}
            error={errors.customVehicleType}
          />
        )}

        <ImageUploader
          images={photos}
          onChange={setPhotos}
          maxFiles={5}
          label="Tempo Photos (maximum 5)"
        />

        <Button type="submit" variant="primary" size="lg" fullWidth>
          {submitLabel}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <OwnerInformationForm values={values} errors={errors} onChange={handleChange} />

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
          placeholder="Enter your vehicle (e.g. Bolero Pickup, Traveller)"
          icon={<Truck size={16} />}
          value={values.customVehicleType}
          onChange={(e) => handleChange('customVehicleType', e.target.value)}
          error={errors.customVehicleType}
        />
      )}

      <Input
        id="vehicleCapacity"
        placeholder="Vehicle Capacity (e.g. 1000 Kg or 17 Seater)"
        icon={<Package size={16} />}
        value={values.vehicleCapacity}
        onChange={(e) => handleChange('vehicleCapacity', e.target.value)}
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
        label="Upload Tempo Photo (JPG, PNG)"
      />

      <Button type="submit" variant="primary" size="lg" fullWidth>
        {submitLabel}
      </Button>
    </form>
  );
}
