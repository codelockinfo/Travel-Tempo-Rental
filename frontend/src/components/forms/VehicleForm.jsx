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
