import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { SectionHeading } from '../../components/common/SectionHeading';
import { PageContainer } from '../../components/layout/PageContainer';
import { VehicleActionButtons } from '../../components/vehicle/VehicleActionButtons';
import { VehicleDetails } from '../../components/vehicle/VehicleDetails';
import { VehicleImageGallery } from '../../components/vehicle/VehicleImageGallery';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';

export function TempoDetails() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { vehicles, reviews } = useAppContext();

  const vehicle = vehicles.find((v) => String(v.id) === String(id));
  const vehicleReviews = reviews.filter((r) => String(r.vehicleId) === String(id));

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

  return (
    <PageContainer title={vehicle.ownerName} flushTop>
      <Breadcrumb
        items={[
          { label: t('navigation.nearbyTempos'), to: ROUTES.NEARBY_TEMPOS },
          { label: vehicle.ownerName },
        ]}
      />

      <div className="lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-7">
        <div>
          <VehicleImageGallery
            photos={vehicle.photos}
            alt={vehicle.vehicleName}
            onShare={handleShare}
          />
        </div>

        <div className="px-[var(--mobile-container-padding)] lg:px-0">
          <VehicleDetails vehicle={vehicle} />
          <VehicleActionButtons vehicle={vehicle} />
        </div>
      </div>

      <section className="mt-5 px-[var(--mobile-container-padding)] lg:px-0">
        <SectionHeading
          title={`${t('vehicle.reviews')} (${vehicle.reviewCount})`}
          actionLabel={t('reviews.addReview')}
          actionTo={`/tempo/${vehicle.id}/review`}
        />

        {vehicleReviews.length === 0 ? (
          <EmptyState
            title={t('reviews.noReviewsTitle')}
            description={t('reviews.noReviewsDesc')}
            action={
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/tempo/${vehicle.id}/review`)}
              >
                Write a Review
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {vehicleReviews.map((review) => (
              <div key={review.id} className="rounded-2xl border border-border-light bg-white p-3.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[13px] font-bold text-secondary">{review.reviewerName}</span>
                  <span className="text-[11px] text-muted">{review.dateLabel}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star size={14} fill="#FFB900" color="#FFB900" />
                  <span className="text-xs font-bold">{review.rating}.0</span>
                </div>
                <p className="mt-1.5 text-xs text-gray-700">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </PageContainer>
  );
}
