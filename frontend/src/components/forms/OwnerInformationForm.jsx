import { MapPin, Phone, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '../common/Input';

const LETTERS_ONLY_NAME = /[^a-zA-Z\s.'-]/g;

export function OwnerInformationForm({ values, errors, onChange, onBlur }) {
  const { t } = useTranslation();

  return (
    <>
      <Input
        id="ownerName"
        placeholder={t('addTempo.ownerName')}
        icon={<User size={16} />}
        maxLength={60}
        value={values.ownerName}
        onChange={(e) => onChange('ownerName', e.target.value.replace(LETTERS_ONLY_NAME, ''))}
        onBlur={() => onBlur?.('ownerName')}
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
          onChange('mobileNumber', e.target.value.replace(/\D/g, '').slice(0, 10))
        }
        onBlur={() => onBlur?.('mobileNumber')}
        error={errors.mobileNumber}
      />

      <Input
        id="address"
        placeholder={t('addTempo.addressPlaceholder')}
        icon={<MapPin size={16} />}
        maxLength={250}
        value={values.address}
        onChange={(e) => onChange('address', e.target.value)}
        onBlur={() => onBlur?.('address')}
        error={errors.address}
      />
    </>
  );
}
