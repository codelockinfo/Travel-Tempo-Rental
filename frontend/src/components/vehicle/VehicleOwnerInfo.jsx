import { BadgeCheck, MapPin, Phone, Star, User } from 'lucide-react';

export function VehicleOwnerInfo({ vehicle }) {
  const reviewCount = Number(vehicle.reviewCount || 0);
  const rating = Number(vehicle.rating || 5).toFixed(1);

  return (
    <div>
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-border-light">
        <div className="flex items-center gap-1.5">
          <Star size={15} fill="#FFB900" color="#FFB900" />
          <span className="text-[13px] font-bold text-secondary">{rating}</span>
          <span className="text-xs text-muted">
            ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
          </span>
        </div>

        {vehicle.verified && (
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-600">
            <BadgeCheck size={13} /> Verified
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3.5">
        <div className="flex items-start gap-3">
          <User size={17} className="mt-0.5 shrink-0 text-amber-500" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-muted">Owner Name</div>
            <h1 className="text-[14px] font-bold leading-snug text-secondary">
              {vehicle.ownerName}
            </h1>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Phone size={17} className="mt-0.5 shrink-0 text-amber-500" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-muted">Mobile Number</div>
            <div className="text-[13.5px] font-semibold text-secondary">
              {vehicle.mobileNumber}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin size={17} className="mt-0.5 shrink-0 text-amber-500" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-muted">Address</div>
            <div className="text-[13.5px] font-semibold leading-snug text-secondary">
              {vehicle.address}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
