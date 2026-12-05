import { ArrowUpRight, MapPin, Phone, Star, Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { getGooglePlacePhotoUrl } from '../../services/tempoSearchService';
import { formatPhoneLink, getFallbackVehicleImage } from '../../utils/formatters';
import { Button } from '../common/Button';
import { RatingStars } from '../common/RatingStars';

export function GoogleBusinessCard({ business }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const photoUrl = getGooglePlacePhotoUrl(business.photoName);
  const fallbackSrc = getFallbackVehicleImage(business.categoryLabel || business.businessName);

  const handleImageError = (e) => {
    if (e.currentTarget.dataset.fallbackApplied) return;
    e.currentTarget.dataset.fallbackApplied = '1';
    e.currentTarget.src = fallbackSrc;
  };

  const goToDetails = () => {
    if (!business?.id) return;
    try {
      sessionStorage.setItem(`tw_google_place_${business.id}`, JSON.stringify(business));
    } catch {
      // ignore storage quota errors
    }
    navigate(`/place/${encodeURIComponent(business.id)}`, { state: { business } });
  };

  return (
    <article className="group flex items-stretch gap-3 rounded-2xl border border-border-light bg-white p-2.5 shadow-sm transition-all duration-300 lg:flex-col lg:gap-0 lg:overflow-hidden lg:p-0 lg:hover:-translate-y-1.5 lg:hover:border-primary lg:hover:shadow-lg">
      <div
        onClick={goToDetails}
        className="relative h-[100px] w-[96px] min-w-[96px] min-[360px]:h-[108px] min-[360px]:w-[110px] min-[360px]:min-w-[110px] cursor-pointer overflow-hidden rounded-xl bg-gray-100 lg:h-[190px] lg:w-full lg:min-w-0 lg:rounded-none"
      >
        <img
          src={photoUrl || fallbackSrc}
          alt={business.businessName}
          onError={handleImageError}
          className="h-full w-full object-cover transition duration-500 lg:group-hover:scale-105"
        />
        <div className="pointer-events-none hidden lg:block">
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 max-w-[65%] truncate rounded-full bg-secondary/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {business.categoryLabel || 'Tempo Rental'}
          </span>
          {business.rating !== null && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-secondary shadow-sm">
              <Star size={12} fill="#FFB900" color="#FFB900" />
              <span>{Number(business.rating).toFixed(1)}</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1 lg:gap-2.5 lg:p-4">
        {business.rating !== null && (
          <div className="lg:hidden">
            <RatingStars rating={business.rating} reviewCount={business.reviewCount || 0} />
          </div>
        )}

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3
              onClick={goToDetails}
              className="cursor-pointer truncate text-[13px] font-bold text-secondary transition group-hover:text-primary-hover lg:text-base"
            >
              {business.businessName}
            </h3>
            <div className="mt-0.5 flex items-center gap-1 text-[11.5px] font-semibold text-secondary lg:mt-1 lg:text-xs">
              <Truck size={12} className="shrink-0 text-primary-hover" />
              <span className="truncate">{business.categoryLabel || 'Tempo Rental Service'}</span>
            </div>
          </div>

          <span className="hidden shrink-0 rounded-full bg-body-bg px-2.5 py-1 text-[10.5px] font-semibold text-muted lg:inline-block">
            Google
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11.5px] text-muted lg:text-xs">
          <div className="flex min-w-0 items-center gap-1">
            <MapPin size={13} className="shrink-0 text-muted" />
            <span className="truncate">
              {business.distanceKm !== null ? `${business.distanceKm} ${t('common.km')} · ` : ''}
              {business.address}
            </span>
          </div>
          {business.reviewCount !== null && (
            <span className="hidden shrink-0 text-[11px] text-muted lg:inline">
              {t('common.reviewsCount', { count: business.reviewCount || 0 })}
            </span>
          )}
        </div>

        <div
          className={`mt-1 flex items-center gap-2 lg:mt-0.5 lg:grid lg:pt-1 ${
            business.phoneNumber ? 'lg:grid-cols-2' : 'lg:grid-cols-1'
          }`}
        >
          {business.phoneNumber && (
            <a href={formatPhoneLink(business.phoneNumber)} className="block w-full min-w-0 flex-1">
              <Button variant="primary" size="sm" fullWidth icon={<Phone size={14} />}>
                {t('common.callNow')}
              </Button>
            </a>
          )}
          <button
            type="button"
            onClick={goToDetails}
            aria-label={`View ${business.businessName} details`}
            className={`${
              business.phoneNumber ? 'hidden lg:inline-flex' : 'inline-flex'
            } h-9 w-full min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border-[1.5px] border-border-light bg-white px-3 text-xs font-semibold whitespace-nowrap text-secondary transition hover:border-secondary hover:bg-body-bg`}
          >
            <span>{t('common.details')}</span>
            <ArrowUpRight size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
