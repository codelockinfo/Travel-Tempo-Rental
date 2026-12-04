import { useState } from 'react';
import { MapPin, Phone, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

export function ProfileForm({ profile, onSave }) {
  const { t } = useTranslation();
  const [name, setName] = useState(profile.name);
  const [mobileNumber, setMobileNumber] = useState(profile.mobileNumber);
  const [city, setCity] = useState(profile.city);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave?.({ name: name.trim(), mobileNumber: mobileNumber.trim(), city: city.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        id="profileName"
        label={t('settings.fullName')}
        icon={<User size={16} />}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Input
        id="profileMobile"
        label={t('settings.mobileNumber')}
        icon={<Phone size={16} />}
        value={mobileNumber}
        onChange={(e) => setMobileNumber(e.target.value)}
      />
      <Input
        id="profileCity"
        label={t('settings.city')}
        icon={<MapPin size={16} />}
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />
      <Button type="submit" variant="primary" size="md" fullWidth>
        {t('settings.saveProfile')}
      </Button>
    </form>
  );
}
