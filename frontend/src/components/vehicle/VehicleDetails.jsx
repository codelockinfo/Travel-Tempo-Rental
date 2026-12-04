import { Truck } from 'lucide-react';

export function VehicleDetails({ vehicle }) {
  return (
    <section className="mt-7 px-[var(--mobile-container-padding)] lg:px-0">
      <h2 className="mb-3.5 flex items-center gap-2 text-lg font-bold text-secondary">
        <Truck size={19} className="text-primary" />
        Vehicle Details
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-3xl">
        <div className="rounded-2xl border border-border-light bg-white px-4 py-3.5 shadow-xs">
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
            Vehicle Type
          </div>
          <div className="mt-1 text-[14px] font-bold text-secondary">
            {vehicle.vehicleName || 'Tempo'}
          </div>
        </div>

        <div className="rounded-2xl border border-border-light bg-white px-4 py-3.5 shadow-xs">
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
            Capacity
          </div>
          <div className="mt-1 text-[14px] font-bold text-secondary">
            {vehicle.vehicleCapacity || 'Standard'}
          </div>
        </div>
      </div>

      {vehicle.rentalFor && (
        <p className="mt-3.5 text-[13.5px] leading-relaxed text-gray-600 lg:max-w-3xl">
          {vehicle.rentalFor}
        </p>
      )}
    </section>
  );
}
