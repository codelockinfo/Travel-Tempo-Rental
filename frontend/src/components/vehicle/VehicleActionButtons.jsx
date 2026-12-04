import { Phone, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { formatPhoneLink } from '../../utils/formatters';
import { Button } from '../common/Button';
export function VehicleActionButtons({ vehicle }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
      <a href={formatPhoneLink(vehicle.mobileNumber)} style={{ width: '100%' }}>
        <Button variant="primary" size="lg" fullWidth icon={<Phone size={18} />}>
          {t('common.callNow')}
        </Button>
      </a>
      <Button
        variant="outline"
        size="md"
        fullWidth
        icon={<Star size={16} />}
        onClick={() => navigate(`/tempo/${vehicle.id}/review`)}
      >
        {t('vehicle.writeFirstReview')}
      </Button>
    </div>
  );
}
