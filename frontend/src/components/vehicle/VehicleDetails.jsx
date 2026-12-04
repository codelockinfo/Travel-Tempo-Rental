import { Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { VehicleOwnerInfo } from './VehicleOwnerInfo';
export function VehicleDetails({ vehicle }) {
  const { t } = useTranslation();

  return (
    <div className="mt-3 rounded-2xl border border-border-light bg-white p-4">
      <VehicleOwnerInfo vehicle={vehicle} />

      <div className="flex items-start gap-3 border-t border-border-light pt-3">
        <Truck size={18} className="mt-0.5 shrink-0 text-secondary" />
        <div>
          <div className="text-[11px] font-bold text-secondary">{t('vehicle.vehicleDetails')}</div>
          <div className="mt-1 space-y-0.5 text-[13px] text-gray-700">
            <div>{t('vehicle.vehicleType')}: {vehicle.vehicleName}</div>
            <div>{t('vehicle.capacity')}: {vehicle.vehicleCapacity}</div>
            <div>{t('vehicle.availableFor')}: {vehicle.rentalFor}</div>
            {vehicle.availableFor?.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1.5 pt-1">
                {vehicle.availableFor.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
