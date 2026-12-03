import { MapPin, Phone, User } from 'lucide-react';
import { Input } from '../common/Input';

export function OwnerInformationForm({ values, errors, onChange }) {
  return (
    <>
      <Input
        id="ownerName"
        placeholder="Owner Name"
        icon={<User size={16} />}
        value={values.ownerName}
        onChange={(e) => onChange('ownerName', e.target.value)}
        error={errors.ownerName}
      />

      <Input
        id="mobileNumber"
        type="tel"
        placeholder="Mobile Number (e.g. +91 98765 43210)"
        icon={<Phone size={16} />}
        value={values.mobileNumber}
        onChange={(e) => onChange('mobileNumber', e.target.value)}
        error={errors.mobileNumber}
      />

      <Input
        id="address"
        placeholder="Address (Area, Surat)"
        icon={<MapPin size={16} />}
        value={values.address}
        onChange={(e) => onChange('address', e.target.value)}
        error={errors.address}
      />
    </>
  );
}
