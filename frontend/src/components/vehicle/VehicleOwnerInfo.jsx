import { BadgeCheck, MapPin, Phone, User } from 'lucide-react';
import { VehicleRating } from './VehicleRating';

export function VehicleOwnerInfo({ vehicle }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-2">
        <h1 className="text-xl font-bold text-secondary">{vehicle.ownerName}</h1>
        {vehicle.verified && <BadgeCheck size={20} className="text-sky-500" />}
      </div>

      <VehicleRating rating={vehicle.rating} reviewCount={vehicle.reviewCount} />

      <div className="my-4 flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <User size={18} className="mt-0.5 shrink-0 text-secondary" />
          <div>
            <div className="text-[11px] text-muted">Owner Name</div>
            <div className="text-[13px] font-semibold text-secondary">{vehicle.ownerName}</div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Phone size={18} className="mt-0.5 shrink-0 text-secondary" />
          <div>
            <div className="text-[11px] text-muted">Mobile Number</div>
            <div className="text-[13px] font-semibold text-secondary">{vehicle.mobileNumber}</div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin size={18} className="mt-0.5 shrink-0 text-secondary" />
          <div>
            <div className="text-[11px] text-muted">Address</div>
            <div className="text-[13px] font-semibold text-secondary">{vehicle.address}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
