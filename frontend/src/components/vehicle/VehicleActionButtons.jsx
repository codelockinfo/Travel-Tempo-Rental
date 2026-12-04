import { Phone, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { resolveCallSourceLabel, trackCallNowClick } from '../../services/vehicleService';
import { formatPhoneLink } from '../../utils/formatters';
import { Button } from '../common/Button';

export function VehicleActionButtons({ vehicle }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { openReviewPopup } = useAppContext();

  return (
    <div className="mt-5 flex flex-col gap-2.5">
      <a
        href={formatPhoneLink(vehicle.mobileNumber)}
        onClick={() => trackCallNowClick(vehicle.id, resolveCallSourceLabel(pathname))}
        className="w-full"
      >
        <Button variant="primary" size="lg" fullWidth icon={<Phone size={17} />}>
          {t('common.callNow')}
        </Button>
      </a>
      <Button
        variant="secondary"
        size="md"
        fullWidth
        icon={<Star size={16} />}
        onClick={() => openReviewPopup(vehicle.id)}
      >
        {t('vehicle.writeFirstReview')}
      </Button>
    </div>
  );
}
