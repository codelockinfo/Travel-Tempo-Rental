import { ArrowUpRight, MapPin, Phone, Star, Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { localizeDynamicText, translateVehicleType } from '../../i18n/i18n';
import { getVehicleDetailPath, resolveCallSourceLabel, trackCallNowClick } from '../../services/vehicleService';
import { formatPhoneLink, getFallbackVehicleImage } from '../../utils/formatters';
import { RatingStars } from '../common/RatingStars';
import { Button } from '../common/Button';
export function VehicleCard({ vehicle }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const goToDetails = () => navigate(getVehicleDetailPath(vehicle));
  const fallbackSrc = getFallbackVehicleImage(vehicle.vehicleType || vehicle.vehicleName);

  const handleImageError = (e) => {
    if (e.currentTarget.dataset.fallbackApplied) return;
    e.currentTarget.dataset.fallbackApplied = '1';
    e.currentTarget.src = fallbackSrc;
  };

  return (
    <article className="group flex items-stretch gap-3 rounded-2xl border border-border-light bg-white p-2.5 shadow-sm transition-all duration-300 lg:flex-col lg:gap-0 lg:overflow-hidden lg:p-0 lg:hover:-translate-y-1.5 lg:hover:border-primary lg:hover:shadow-lg">
      <div
        className="relative h-[100px] w-[96px] min-w-[96px] min-[360px]:h-[108px] min-[360px]:w-[110px] min-[360px]:min-w-[110px] cursor-pointer overflow-hidden rounded-xl bg-gray-100 lg:h-[190px] lg:w-full lg:min-w-0 lg:rounded-none"
        onClick={goToDetails}
      >
        <img
          src={vehicle.photos?.[0] || fallbackSrc}
          alt={vehicle.vehicleName}
          onError={handleImageError}
          className="h-full w-full object-cover transition duration-500 lg:group-hover:scale-105"
        />
        <div className="pointer-events-none hidden lg:block">
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 rounded-full bg-secondary/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {translateVehicleType(t, vehicle.vehicleType)}
          </span>
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-secondary shadow-sm">
            <Star size={12} fill="#FFB900" color="#FFB900" />
            <span>{Number(vehicle.rating || 5).toFixed(1)}</span>
          </span>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1 lg:gap-2.5 lg:p-4">
        <div className="lg:hidden">
          <RatingStars rating={vehicle.rating} reviewCount={vehicle.reviewCount} />
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3
              className="cursor-pointer truncate text-[13px] font-bold text-secondary transition hover:text-primary-hover lg:text-base"
              onClick={goToDetails}
            >
              {localizeDynamicText(vehicle.ownerName, lang)}
            </h3>
            <div className="mt-0.5 flex items-center gap-1 text-[11.5px] font-semibold text-secondary lg:mt-1 lg:text-xs">
              <Truck size={12} className="shrink-0 text-primary-hover" />
              <span className="truncate">{translateVehicleType(t, vehicle.vehicleName)}</span>
            </div>
          </div>

          {vehicle.vehicleCapacity && (
            <span className="hidden shrink-0 rounded-full bg-body-bg px-2.5 py-1 text-[11px] font-semibold text-muted lg:inline-block">
              {vehicle.vehicleCapacity}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 text-[11.5px] text-muted lg:text-xs">
          <div className="flex min-w-0 items-center gap-1">
            <MapPin size={13} className="shrink-0 text-muted" />
            <span className="truncate">
              {vehicle.distanceKm} {t('common.km')} · {localizeDynamicText(vehicle.area, lang)}, {localizeDynamicText(vehicle.city, lang)}
            </span>
          </div>
          <span className="hidden shrink-0 text-[11px] text-muted lg:inline">
            {t('common.reviewsCount', { count: vehicle.reviewCount || 0 })}
          </span>
        </div>

        <div className="mt-1 flex items-center gap-2 lg:mt-0.5 lg:grid lg:grid-cols-2 lg:pt-1">
          <a
            href={formatPhoneLink(vehicle.mobileNumber)}
            onClick={() => trackCallNowClick(vehicle.id, resolveCallSourceLabel(pathname))}
            className="block w-full min-w-0 flex-1"
          >
            <Button variant="primary" size="sm" fullWidth icon={<Phone size={14} />}>
              {t('common.callNow')}
            </Button>
          </a>
          <button
            type="button"
            onClick={goToDetails}
            aria-label={`View ${vehicle.ownerName} details`}
            className="hidden h-9 w-full min-w-0 cursor-pointer items-center justify-center gap-1 rounded-full border-[1.5px] border-border-light bg-white px-3 text-xs font-semibold whitespace-nowrap text-secondary transition hover:border-secondary hover:bg-body-bg lg:inline-flex"
          >
            <span>{t('common.details')}</span>
            <ArrowUpRight size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
