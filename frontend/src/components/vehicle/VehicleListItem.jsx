import { MapPin, Phone, Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { localizeDynamicText, translateVehicleType } from '../../i18n/i18n';
import { getVehicleDetailPath, resolveCallSourceLabel, trackCallNowClick } from '../../services/vehicleService';
import { formatPhoneLink, getFallbackVehicleImage } from '../../utils/formatters';
import { RatingStars } from '../common/RatingStars';

export function VehicleListItem({ vehicle }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const goToDetails = () => navigate(getVehicleDetailPath(vehicle));
  const fallbackSrc = getFallbackVehicleImage(vehicle.vehicleType || vehicle.vehicleName);

  return (
    <article className="flex items-center gap-3 rounded-2xl border border-border-light bg-white px-3 py-2.5 shadow-sm">
      <div
        className="h-[74px] w-[82px] shrink-0 cursor-pointer overflow-hidden rounded-lg bg-gray-100"
        onClick={goToDetails}
      >
        <img
          src={vehicle.photos?.[0] || fallbackSrc}
          alt={vehicle.vehicleName}
          onError={(e) => {
            if (e.currentTarget.dataset.fallbackApplied) return;
            e.currentTarget.dataset.fallbackApplied = '1';
            e.currentTarget.src = fallbackSrc;
          }}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="min-w-0 flex-1 cursor-pointer" onClick={goToDetails}>
        <h3 className="mb-0.5 truncate text-[13px] font-bold text-secondary">
          {localizeDynamicText(vehicle.ownerName, lang)}
        </h3>
        <RatingStars rating={vehicle.rating} reviewCount={vehicle.reviewCount} size={13} />
        <div className="mt-0.5 flex items-center gap-1 text-[11.5px] text-muted">
          <MapPin size={12} className="shrink-0 text-muted" />
          <span>
            {vehicle.distanceKm} {t('common.km')} · {localizeDynamicText(vehicle.area, lang)}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-1 text-[11.5px] font-semibold text-secondary">
          <Truck size={12} className="shrink-0 text-primary" />
          <span className="truncate">{translateVehicleType(t, vehicle.vehicleName)}</span>
        </div>
      </div>

      <a
        href={formatPhoneLink(vehicle.mobileNumber)}
        onClick={() => trackCallNowClick(vehicle.id, resolveCallSourceLabel(pathname))}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-secondary transition hover:bg-primary-hover"
        aria-label={`Call ${vehicle.ownerName}`}
      >
        <Phone size={16} />
      </a>
    </article>
  );
}
