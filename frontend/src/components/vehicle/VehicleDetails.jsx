import { Truck } from 'lucide-react';
import { VehicleOwnerInfo } from './VehicleOwnerInfo';

export function VehicleDetails({ vehicle }) {
  return (
    <div className="mt-3 rounded-2xl border border-border-light bg-white p-4">
      <VehicleOwnerInfo vehicle={vehicle} />

      <div className="flex items-start gap-3 border-t border-border-light pt-3">
        <Truck size={18} className="mt-0.5 shrink-0 text-secondary" />
        <div>
          <div className="text-[11px] font-bold text-secondary">Vehicle Details</div>
          <div className="mt-1 space-y-0.5 text-[13px] text-gray-700">
            <div>Vehicle Type: {vehicle.vehicleName}</div>
            <div>Vehicle Number: {vehicle.vehicleNumber}</div>
            <div>Capacity: {vehicle.vehicleCapacity}</div>
            <div>Rental for: {vehicle.rentalFor}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
