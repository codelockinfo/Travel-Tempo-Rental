import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useParams, useNavigate } from 'react-router-dom';
import { BadgeCheck, Star } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { TempoDetailsSkeleton } from '../../components/common/Skeletons';
import { PageContainer } from '../../components/layout/PageContainer';
import { VehicleActionButtons } from '../../components/vehicle/VehicleActionButtons';
import { VehicleDetails } from '../../components/vehicle/VehicleDetails';
import { VehicleImageGallery } from '../../components/vehicle/VehicleImageGallery';
import { VehicleOwnerInfo } from '../../components/vehicle/VehicleOwnerInfo';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { localizeDynamicText, translateReviewComment } from '../../i18n/i18n';
import { fetchReviews, normalizeReview } from '../../services/reviewService';
import { normalizeVehicle } from '../../services/vehicleService';

function getReviewerInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'HC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function TempoDetails({ vehicleOverride = null }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { id } = useParams();
  const navigate = useNavigate();
  const { vehicles, vehiclesLoading, openReviewPopup, reviewRefreshTick } = useAppContext();
  const [vehicleReviews, setVehicleReviews] = useState([]);

  const normalizedOverride = useMemo(
    () => (vehicleOverride ? normalizeVehicle(vehicleOverride) : null),
    [vehicleOverride]
  );

  const vehicle =
    normalizedOverride || vehicles.find((v) => String(v.id) === String(id));
  const activeVehicleId = vehicle?.id || id;

  useEffect(() => {
    if (!activeVehicleId || Number.isNaN(Number(activeVehicleId))) {
      setVehicleReviews([]);
      return undefined;
    }
    let active = true;
    fetchReviews(Number(activeVehicleId))
      .then((res) => {
        if (!active) return;
        const rows = res?.data?.reviews || [];
        setVehicleReviews(rows.map(normalizeReview));
      })
      .catch(() => {
        if (active) setVehicleReviews([]);
      });
    return () => {
      active = false;
    };
  }, [activeVehicleId, reviewRefreshTick]);

  // Redirect legacy /tempo/:id URL to canonical /<vehicle-slug>
  if (!normalizedOverride && id && vehicle?.slug) {
    return <Navigate replace to={`/${vehicle.slug}`} />;
  }

  const handleShare = async () => {
    const shareText = `${vehicle?.ownerName} - ${vehicle?.vehicleName} (${vehicle?.mobileNumber})`;
    if (navigator.share) {
      try {
        await navigator.share({ title: vehicle?.ownerName, text: shareText, url: window.location.href });
      } catch {
        // User cancelled share
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
    }
  };

  if (!vehicle && vehiclesLoading) {
    return (
      <PageContainer title={t('vehicle.tempoDetails')} flushTop>
        <TempoDetailsSkeleton />
      </PageContainer>
    );
  }

  if (!vehicle) {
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

  const locationSubtitle = [
    localizeDynamicText(vehicle.area, lang),
    localizeDynamicText(vehicle.city, lang),
  ]
    .filter(Boolean)
    .join(', ');
  const localizedOwnerName = localizeDynamicText(vehicle.ownerName, lang);

  const topBanner = (
    <section className="relative overflow-hidden bg-[#111111] text-white">
      {/* Right-side curved golden accent arcs */}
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

  return (
    <PageContainer title={localizedOwnerName} flushTop topBanner={topBanner}>
      {/* Top Two-Column Layout with Sticky Right Card */}
      <div className="pt-0 md:pt-2 lg:grid lg:grid-cols-[1.35fr_0.75fr] lg:items-start lg:gap-7">
        {/* Left Scrollable Column */}
        <div className="min-w-0">
          <VehicleImageGallery
            photos={vehicle.photos}
            alt={vehicle.vehicleName}
            onShare={handleShare}
          />

          {/* Mobile/Tablet Contact Card (appears directly below gallery on small screens) */}
          <div className="mt-4 px-[var(--mobile-container-padding)] lg:hidden">
            <div className="rounded-2xl border border-border-light bg-white p-5 shadow-sm">
              <VehicleOwnerInfo vehicle={vehicle} />
              <VehicleActionButtons vehicle={vehicle} />
            </div>
          </div>

          {/* Vehicle Details Section (Mobile/Tablet only; moves into sticky right card on Desktop) */}
          <div className="lg:hidden">
            <VehicleDetails vehicle={vehicle} />
          </div>

          {/* Customer Reviews Grid */}
          <section className="mt-8 px-[var(--mobile-container-padding)] lg:px-0">
            <h2 className="mb-4 text-lg font-bold text-secondary">
              {t('navigation.customerReviews')} ({vehicleReviews.length})
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {vehicleReviews.map((review) => (
                <div
                  key={review.id}
                  className="flex flex-col justify-between rounded-2xl border border-border-light bg-white p-4 shadow-xs"
                >
                  <div>
                    <div className="mb-2.5 flex items-center gap-2.5">
                      <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-secondary">
                        {getReviewerInitials(review.reviewerName)}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-bold text-secondary">
                          {localizeDynamicText(review.reviewerName, lang)}
                        </div>
                        <div className="truncate text-[11px] text-muted">
                          {[localizeDynamicText(review.city, lang), review.dateLabel].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                    </div>

                    <div className="mb-2 flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          size={13}
                          fill={starIdx < Math.round(review.rating) ? '#FFB900' : '#E5E7EB'}
                          color={starIdx < Math.round(review.rating) ? '#FFB900' : '#E5E7EB'}
                        />
                      ))}
                    </div>

                    <p className="text-[12.5px] leading-relaxed text-gray-700">
                      {translateReviewComment(review.comment, lang)}
                    </p>
                  </div>

                  {Array.isArray(review.photos) && review.photos.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {review.photos.map((photoUrl, idx) => (
                        <img
                          key={`${review.id}-photo-${idx}`}
                          src={photoUrl}
                          alt={`Review by ${review.reviewerName}`}
                          className="h-14 w-14 rounded-xl border border-border-light object-cover"
                          loading="lazy"
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Write a Review CTA Card */}
              <div className="flex flex-col justify-between rounded-2xl border border-border-light bg-[#F8F9FA] p-5">
                <div>
                  <h3 className="text-[15px] font-bold text-secondary">{t('vehicle.hiredTempo')}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {t('vehicle.shareExperience')}
                  </p>
                </div>
                <div className="mt-4">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => openReviewPopup(vehicle.id)}
                  >
                    {t('vehicle.writeFirstReview')}
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Contact & Action Card (Desktop) */}
        <aside className="hidden lg:sticky lg:top-[88px] lg:block">
          <div className="rounded-2xl border border-border-light bg-white p-5 shadow-sm">
            <VehicleOwnerInfo vehicle={vehicle} />
            <VehicleActionButtons vehicle={vehicle} />
            <VehicleDetails vehicle={vehicle} compact />
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}
