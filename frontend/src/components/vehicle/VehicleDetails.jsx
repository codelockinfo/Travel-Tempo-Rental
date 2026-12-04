import { Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { localizeDynamicText, translateVehicleType } from '../../i18n/i18n';

export function VehicleDetails({ vehicle }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  return (
    <section className="mt-7 px-[var(--mobile-container-padding)] lg:px-0">
      <h2 className="mb-3.5 flex items-center gap-2 text-lg font-bold text-secondary">
        <Truck size={19} className="text-primary" />
        {t('vehicle.vehicleDetails')}
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-3xl">
        <div className="rounded-2xl border border-border-light bg-white px-4 py-3.5 shadow-xs">
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
            {t('vehicle.vehicleType')}
          </div>
          <div className="mt-1 text-[14px] font-bold text-secondary">
            {translateVehicleType(t, vehicle.vehicleName || 'Tempo')}
          </div>
        </div>

        <div className="rounded-2xl border border-border-light bg-white px-4 py-3.5 shadow-xs">
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
            {t('vehicle.capacity')}
          </div>
          <div className="mt-1 text-[14px] font-bold text-secondary">
            {vehicle.vehicleCapacity || t('vehicle.standardCapacity')}
          </div>
        </div>
      </div>

      {vehicle.availableFor?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5 lg:max-w-3xl">
          {vehicle.availableFor.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800"
            >
              {localizeDynamicText(tag, lang)}
            </span>
          ))}
        </div>
      )}

      {vehicle.rentalFor && (
        <p className="mt-3.5 text-[13.5px] leading-relaxed text-gray-600 lg:max-w-3xl">
          {localizeDynamicText(vehicle.rentalFor, lang)}
        </p>
      )}
    </section>
  );
}
