import { useState } from 'react';
import { Hash, Package, Truck } from 'lucide-react';
import { VEHICLE_CATEGORIES } from '../../constants/mockData';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { ImageUploader } from './ImageUploader';
import { OwnerInformationForm } from './OwnerInformationForm';

export function VehicleForm({
  initialValues = null,
  onSubmit,
  submitLabel = 'Submit Details',
}) {
  const typeOptions = VEHICLE_CATEGORIES.filter((c) => c !== 'All');

  const [values, setValues] = useState({
    ownerName: initialValues?.ownerName || '',
    mobileNumber: initialValues?.mobileNumber || '',
    address: initialValues?.address || '',
    vehicleType: initialValues?.vehicleType || typeOptions[0],
    vehicleNumber: initialValues?.vehicleNumber || '',
    vehicleCapacity: initialValues?.vehicleCapacity || '',
  });
  const [photos, setPhotos] = useState(initialValues?.photos || []);
  const [errors, setErrors] = useState({});

  const handleChange = (field, val) => {
    setValues((prev) => ({ ...prev, [field]: val }));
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
    if (!values.vehicleNumber.trim()) next.vehicleNumber = 'Vehicle number is required';
    if (!values.vehicleCapacity.trim()) next.vehicleCapacity = 'Vehicle capacity is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit?.({ ...values, photos });
  };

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

      <Input
        id="vehicleNumber"
        placeholder="Vehicle Number (e.g. GJ-05-AB-1234)"
        icon={<Hash size={16} />}
        value={values.vehicleNumber}
        onChange={(e) => handleChange('vehicleNumber', e.target.value)}
        error={errors.vehicleNumber}
      />

      <Input
        id="vehicleCapacity"
        placeholder="Vehicle Capacity (e.g. 1000 Kg or 17 Seater)"
        icon={<Package size={16} />}
        value={values.vehicleCapacity}
        onChange={(e) => handleChange('vehicleCapacity', e.target.value)}
        error={errors.vehicleCapacity}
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
