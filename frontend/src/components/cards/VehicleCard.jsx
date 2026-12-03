import { MapPin, Phone, Users } from 'lucide-react';
import { formatLocation, formatPhoneLink } from '../../utils/formatters';

export function VehicleCard({ vehicle, onSelect }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="flex h-36 items-center justify-center bg-gray-100 text-xs text-gray-400">
        {vehicle.vehicle_photos?.[0] ? (
          <img
            src={vehicle.vehicle_photos[0]}
            alt={vehicle.vehicle_name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>Vehicle Photo</span>
        )}
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111111]">{vehicle.vehicle_name}</h3>
            <p className="text-xs text-gray-500">{vehicle.vehicle_type}</p>
          </div>
          <span className="rounded-full bg-[#FFB900]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#111111]">
            {vehicle.vehicle_capacity}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-gray-600">
          <MapPin className="h-3.5 w-3.5 text-[#FFB900]" />
          <span>{formatLocation(vehicle.area, vehicle.city)}</span>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => onSelect?.(vehicle)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] underline"
          >
            <Users className="h-3.5 w-3.5" />
            View Details
          </button>
          {vehicle.owner_mobile && (
            <a
              href={formatPhoneLink(vehicle.owner_mobile)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFB900] px-3 py-1.5 text-xs font-semibold text-[#111111]"
            >
              <Phone className="h-3.5 w-3.5" />
              Call Owner
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
