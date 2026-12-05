import { MapPin, Phone, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '../common/Input';

export function OwnerInformationForm({ values, errors, onChange }) {
  const { t } = useTranslation();

  return (
    <>
      <Input
        id="ownerName"
        placeholder={t('addTempo.ownerName')}
        icon={<User size={16} />}
        value={values.ownerName}
        onChange={(e) => onChange('ownerName', e.target.value)}
        error={errors.ownerName}
      />

      <Input
        id="mobileNumber"
        type="tel"
        inputMode="numeric"
        placeholder={t('addTempo.mobileNumber')}
        icon={<Phone size={16} />}
        maxLength={10}
        value={values.mobileNumber}
        onChange={(e) =>
          onChange('mobileNumber', e.target.value.replace(/[^0-9]/g, '').slice(0, 10))
        }
        error={errors.mobileNumber}
      />

      <Input
        id="address"
        placeholder={t('addTempo.addressPlaceholder')}
        icon={<MapPin size={16} />}
        value={values.address}
        onChange={(e) => onChange('address', e.target.value)}
        error={errors.address}
      />
    </>
  );
}
