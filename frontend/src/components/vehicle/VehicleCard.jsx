import { MapPin, Phone, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatPhoneLink } from '../../utils/formatters';
import { RatingStars } from '../common/RatingStars';
import { Button } from '../common/Button';

export function VehicleCard({ vehicle }) {
  const navigate = useNavigate();
  const goToDetails = () => navigate(`/tempo/${vehicle.id}`);

  return (
    <article className="flex items-stretch gap-3 rounded-2xl border border-border-light bg-white p-2.5 shadow-sm">
      <div
        className="h-[100px] w-[96px] min-w-[96px] min-[360px]:h-[108px] min-[360px]:w-[110px] min-[360px]:min-w-[110px] cursor-pointer overflow-hidden rounded-xl bg-gray-100"
        onClick={goToDetails}
      >
        <img
          src={vehicle.photos?.[0]}
          alt={vehicle.vehicleName}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
        <RatingStars rating={vehicle.rating} reviewCount={vehicle.reviewCount} />

        <h3
          className="cursor-pointer truncate text-[13px] font-bold text-secondary"
          onClick={goToDetails}
        >
          {vehicle.ownerName}
        </h3>

        <div className="flex items-center gap-1 text-[11.5px] text-muted">
          <MapPin size={13} className="shrink-0 text-muted" />
          <span className="truncate">
            {vehicle.distanceKm} km · {vehicle.area}, {vehicle.city}
          </span>
        </div>

        <div className="flex items-center gap-1 text-[11.5px] font-semibold text-secondary">
          <Truck size={12} className="shrink-0 text-primary" />
          <span className="truncate">{vehicle.vehicleName}</span>
        </div>

        <div className="mt-1 flex items-center gap-2">
          <a href={formatPhoneLink(vehicle.mobileNumber)} className="flex-1">
            <Button variant="primary" size="sm" fullWidth icon={<Phone size={14} />}>
              Call
            </Button>
          </a>
        </div>
      </div>
    </article>
  );
}
