import { Phone, Star } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { formatPhoneLink } from '../../utils/formatters';
import { Button } from '../common/Button';

export function VehicleActionButtons({ vehicle }) {
  const { openReviewPopup } = useAppContext();

  return (
    <div className="mt-5 flex flex-col gap-2.5">
      <a href={formatPhoneLink(vehicle.mobileNumber)} className="w-full">
        <Button variant="primary" size="lg" fullWidth icon={<Phone size={17} />}>
          Call Now
        </Button>
      </a>
      <Button
        variant="secondary"
        size="md"
        fullWidth
        icon={<Star size={16} />}
        onClick={() => openReviewPopup(vehicle.id)}
      >
        Write a Review
      </Button>
    </div>
  );
}
