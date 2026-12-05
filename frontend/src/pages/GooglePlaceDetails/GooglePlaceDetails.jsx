import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  Phone,
  Star,
  Truck,
  User,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { TempoDetailsSkeleton } from '../../components/common/Skeletons';
import { PageContainer } from '../../components/layout/PageContainer';
import { VehicleImageGallery } from '../../components/vehicle/VehicleImageGallery';
import { ROUTES } from '../../constants/routes';
import {
  fetchGooglePlaceDetails,
  getGooglePlacePhotoUrl,
} from '../../services/tempoSearchService';
import { formatPhoneLink, getFallbackVehicleImage } from '../../utils/formatters';

function getReviewerInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'G';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function readCachedBusiness(placeId) {
  if (!placeId) return null;
  try {
    const raw = sessionStorage.getItem(`tw_google_place_${placeId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function GooglePlaceDetails() {
  const { t } = useTranslation();
  const { placeId } = useParams();
  const decodedId = placeId ? decodeURIComponent(placeId) : '';
  const location = useLocation();
  const navigate = useNavigate();

  const initialBusiness = useMemo(
    () => location.state?.business || readCachedBusiness(decodedId) || null,
    [location.state, decodedId]
  );

  const [business, setBusiness] = useState(initialBusiness);
  const [loading, setLoading] = useState(!initialBusiness);

  useEffect(() => {
    setBusiness(initialBusiness);
    setLoading(!initialBusiness);
  }, [initialBusiness]);

  useEffect(() => {
    if (!decodedId) return undefined;
    let active = true;

    fetchGooglePlaceDetails(decodedId)
      .then((res) => {
        if (!active) return;
        const fetched = res?.data?.business;
        if (fetched) {
          setBusiness((prev) => ({
            ...(prev || {}),
            ...fetched,
            distanceKm: prev?.distanceKm ?? fetched.distanceKm ?? null,
          }));
          try {
            sessionStorage.setItem(`tw_google_place_${decodedId}`, JSON.stringify(fetched));
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => {
        // Keep initialBusiness if backend details fetch fails
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [decodedId]);

  const photos = useMemo(() => {
    if (!business) return [];
    const names =
      Array.isArray(business.photoNames) && business.photoNames.length > 0
        ? business.photoNames
        : business.photoName
        ? [business.photoName]
        : [];
    const urls = names.map((n) => getGooglePlacePhotoUrl(n, 900)).filter(Boolean);
    if (urls.length === 0) {
      return [getFallbackVehicleImage(business.categoryLabel || business.businessName)];
    }
    return urls;
  }, [business]);

  const handleShare = async () => {
    const shareText = `${business?.businessName || ''} ${
      business?.phoneNumber ? `(${business.phoneNumber})` : ''
    }`.trim();
    if (navigator.share) {
      try {
        await navigator.share({
          title: business?.businessName || 'Tempo Rental',
          text: shareText,
          url: window.location.href,
        });
      } catch {
        // User cancelled share
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
    }
  };

  if (loading && !business) {
    return (
      <PageContainer title={t('vehicle.tempoDetails')} flushTop>
        <TempoDetailsSkeleton />
      </PageContainer>
    );
  }

  if (!business) {
    return (
      <PageContainer title={t('vehicle.tempoDetails')}>
        <EmptyState
          title={t('vehicle.notFoundTitle')}
          description={t('vehicle.notFoundDesc')}
          action={
            <Button variant="primary" onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}>
              {t('vehicle.backToTempos')}
            </Button>
          }
        />
      </PageContainer>
    );
  }

  const rating = Number(business.rating || 5).toFixed(1);
  const reviewCount = Number(business.reviewCount || 0);
  const googleReviews = Array.isArray(business.reviews) ? business.reviews : [];

  const topBanner = (
    <section className="relative overflow-hidden bg-[#111111] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 h-[320px] w-[320px] rounded-full bg-[#D99B00] sm:h-[400px] sm:w-[400px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-2 -top-24 h-[310px] w-[310px] rounded-full bg-[#FFB900] sm:right-8 sm:h-[380px] sm:w-[380px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-16 -top-24 h-[320px] w-[320px] rounded-full bg-[#111111] sm:right-24 sm:h-[390px] sm:w-[390px]"
      />
    </section>
  );

  const infoContent = (
    <div>
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-border-light">
        <div className="flex items-center gap-1.5">
          <Star size={15} fill="#FFB900" color="#FFB900" />
          <span className="text-[13px] font-bold text-secondary">{rating}</span>
          <span className="text-xs text-muted">
            {t('common.reviewsCount', { count: reviewCount })}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-body-bg px-2.5 py-0.5 text-[11px] font-semibold text-muted">
          Google Places
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-3.5">
        <div className="flex items-start gap-3">
          <User size={17} className="mt-0.5 shrink-0 text-amber-500" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-muted">{t('addTempo.ownerName')}</div>
            <h1 className="text-[14px] font-bold leading-snug text-secondary">
              {business.businessName}
            </h1>
          </div>
        </div>

        {business.phoneNumber && (
          <div className="flex items-start gap-3">
            <Phone size={17} className="mt-0.5 shrink-0 text-amber-500" />
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-muted">{t('vehicle.mobileNumber')}</div>
              <div className="text-[13.5px] font-semibold text-secondary">
                {business.phoneNumber}
              </div>
            </div>
          </div>
        )}

        {business.address && (
          <div className="flex items-start gap-3">
            <MapPin size={17} className="mt-0.5 shrink-0 text-amber-500" />
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-muted">{t('vehicle.address')}</div>
              <div className="text-[13.5px] font-semibold leading-snug text-secondary">
                {business.address}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const actionButtons = (
    <div className="mt-5 flex flex-col gap-2.5">
      {business.phoneNumber && (
        <a href={formatPhoneLink(business.phoneNumber)} className="w-full">
          <Button variant="primary" size="lg" fullWidth icon={<Phone size={17} />}>
            {t('common.callNow')}
          </Button>
        </a>
      )}
      {business.googleMapsUri && (
        <a
          href={business.googleMapsUri}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full"
        >
          <Button variant="secondary" size="md" fullWidth icon={<ExternalLink size={16} />}>
            {t('common.maps')}
          </Button>
        </a>
      )}
      {business.websiteUri && (
        <a
          href={business.websiteUri}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full"
        >
          <Button variant="outline" size="md" fullWidth icon={<Globe size={16} />}>
            Website
          </Button>
        </a>
      )}
    </div>
  );

  const compactDetails = (
    <section className="mt-5 border-t border-border-light pt-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-secondary">
        <Truck size={16} className="text-primary" />
        {t('vehicle.vehicleDetails')}
      </h3>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-border-light bg-[#F8F9FA] px-3 py-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            {t('vehicle.vehicleType')}
          </div>
          <div className="mt-0.5 text-[13px] font-bold text-secondary">
            {business.categoryLabel || 'Tempo Rental'}
          </div>
        </div>

        <div className="rounded-xl border border-border-light bg-[#F8F9FA] px-3 py-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            Source
          </div>
          <div className="mt-0.5 text-[13px] font-bold text-secondary">Google Places</div>
        </div>
      </div>

      {business.openNow !== null && business.openNow !== undefined && (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold">
          <Clock size={14} className="text-amber-500" />
          <span className={business.openNow ? 'text-emerald-700' : 'text-red-600'}>
            {business.openNow ? 'Open Now' : 'Currently Closed'}
          </span>
        </div>
      )}
    </section>
  );

  return (
    <PageContainer title={business.businessName} flushTop topBanner={topBanner}>
      <div className="pt-0 md:pt-2 lg:grid lg:grid-cols-[1.35fr_0.75fr] lg:items-start lg:gap-7">
        {/* Left Scrollable Column */}
        <div className="min-w-0">
          <VehicleImageGallery
            photos={photos}
            alt={business.businessName}
            onShare={handleShare}
          />

          {/* Mobile/Tablet Contact Card */}
          <div className="mt-4 px-[var(--mobile-container-padding)] lg:hidden">
            <div className="rounded-2xl border border-border-light bg-white p-5 shadow-sm">
              {infoContent}
              {actionButtons}
            </div>
          </div>

          {/* Mobile/Tablet Details */}
          <div className="px-[var(--mobile-container-padding)] lg:hidden">
            <div className="mt-5 rounded-2xl border border-border-light bg-white p-5 shadow-sm">
              {compactDetails}
            </div>
          </div>

          {/* Opening Hours (if available) */}
          {Array.isArray(business.openingHours) && business.openingHours.length > 0 && (
            <section className="mt-7 px-[var(--mobile-container-padding)] lg:px-0">
              <h2 className="mb-3.5 flex items-center gap-2 text-lg font-bold text-secondary">
                <Clock size={19} className="text-primary" />
                Business Hours
              </h2>
              <div className="grid grid-cols-1 gap-2 rounded-2xl border border-border-light bg-white p-4 shadow-xs sm:grid-cols-2">
                {business.openingHours.map((line) => (
                  <div key={line} className="text-xs font-medium text-gray-700">
                    {line}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Google Customer Reviews */}
          <section className="mt-8 px-[var(--mobile-container-padding)] lg:px-0">
            <h2 className="mb-4 text-lg font-bold text-secondary">
              {t('navigation.customerReviews')} ({googleReviews.length})
            </h2>

            {googleReviews.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {googleReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex flex-col justify-between rounded-2xl border border-border-light bg-white p-4 shadow-xs"
                  >
                    <div>
                      <div className="mb-2.5 flex items-center gap-2.5">
                        <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-secondary">
                          {getReviewerInitials(rev.reviewerName)}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-[13.5px] font-bold text-secondary">
                            {rev.reviewerName}
                          </div>
                          {rev.dateLabel && (
                            <div className="truncate text-[11px] text-muted">{rev.dateLabel}</div>
                          )}
                        </div>
                      </div>

                      <div className="mb-2 flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            size={13}
                            fill={starIdx < Math.round(rev.rating) ? '#FFB900' : '#E5E7EB'}
                            color={starIdx < Math.round(rev.rating) ? '#FFB900' : '#E5E7EB'}
                          />
                        ))}
                      </div>

                      {rev.comment && (
                        <p className="text-[12.5px] leading-relaxed text-gray-700">
                          {rev.comment}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-border-light bg-[#F8F9FA] p-5 text-xs text-muted">
                Rated {rating} / 5 ({reviewCount} reviews on Google)
              </div>
            )}
          </section>
        </div>

        {/* Right Sticky Contact & Action Card (Desktop) */}
        <aside className="hidden lg:sticky lg:top-[88px] lg:block">
          <div className="rounded-2xl border border-border-light bg-white p-5 shadow-sm">
            {infoContent}
            {actionButtons}
            {compactDetails}
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}
