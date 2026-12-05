import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { Star } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { RatingStars } from '../../components/common/RatingStars';
import { SectionHeading } from '../../components/common/SectionHeading';
import { Select } from '../../components/common/Select';
import { ReviewForm } from '../../components/forms/ReviewForm';
import { PageContainer } from '../../components/layout/PageContainer';
import { useAppContext } from '../../context/AppContext';
import { localizeDynamicText, translateReviewComment, translateVehicleType } from '../../i18n/i18n';

export function Reviews() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { id } = useParams();
  const { vehicles, reviews, addReview } = useAppContext();
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    id ? String(id) : vehicles[0]?.id ? String(vehicles[0].id) : ''
  );
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const selectedVehicle =
    vehicles.find((v) => String(v.id) === String(selectedVehicleId)) || null;

  const handleReviewSubmit = async (data) => {
    await addReview({
      vehicleId: selectedVehicle ? selectedVehicle.id : null,
      ...data,
    });
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 3000);
  };

  return (
    <PageContainer title={t('reviews.addReview')}>
      <Breadcrumb items={[{ label: t('navigation.reviews') }]} />

      {selectedVehicle && (
        <div className="mb-3.5 flex items-center gap-3 rounded-2xl border border-border-light bg-white px-3 py-2.5 shadow-sm">
          <div className="h-[68px] w-[78px] shrink-0 overflow-hidden rounded-lg bg-gray-100">
            <img
              src={selectedVehicle.photos?.[0]}
              alt={selectedVehicle.vehicleName}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="mb-0.5 text-[13px] font-bold text-secondary">
              {localizeDynamicText(selectedVehicle.ownerName, lang)}
            </h3>
            <p className="mb-0.5 text-xs text-muted">
              {translateVehicleType(t, selectedVehicle.vehicleName)}
            </p>
            <RatingStars
              rating={selectedVehicle.rating}
              reviewCount={selectedVehicle.reviewCount}
              size={13}
            />
          </div>
        </div>
      )}

      <div className="mb-5 rounded-2xl border border-border-light bg-white p-4">
        {!id && (
          <Select
            id="reviewVehicle"
            label={t('reviews.selectTempoOptional')}
            value={selectedVehicleId}
            options={[
              { value: '', label: t('reviews.generalExperience') },
              ...vehicles.map((v) => ({
                value: String(v.id),
                label: `${localizeDynamicText(v.ownerName, lang)} (${translateVehicleType(t, v.vehicleName)})`,
              })),
            ]}
            onChange={(e) => setSelectedVehicleId(e.target.value)}
          />
        )}

        {submittedNotice && (
          <div className="mb-3 rounded-xl bg-green-100 px-3.5 py-2.5 text-[13px] font-semibold text-green-800">
            {t('reviews.thankYou')}
          </div>
        )}

        <ReviewForm onSubmit={handleReviewSubmit} />
      </div>

      <SectionHeading title={t('reviews.allReviews', { count: reviews.length })} />
      <div className="flex flex-col gap-3">
        {reviews.map((review) => {
          const vehicle = vehicles.find((v) => v.id === review.vehicleId);
          return (
            <div key={review.id} className="rounded-2xl border border-border-light bg-white p-3.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[13px] font-bold text-secondary">
                  {localizeDynamicText(review.reviewerName, lang)}
                </span>
                <span className="text-[11px] text-muted">{review.dateLabel}</span>
              </div>
              {vehicle && (
                <div className="mb-1 text-[11.5px] text-muted">
                  {localizeDynamicText(vehicle.ownerName, lang)} · {translateVehicleType(t, vehicle.vehicleName)}
                </div>
              )}
              <div className="flex items-center gap-1">
                <Star size={13} fill="#FFB900" color="#FFB900" />
                <span className="text-xs font-bold">{review.rating}.0</span>
              </div>
              <p className="mt-1.5 text-xs text-gray-700">
                {translateReviewComment(review.comment, lang)}
              </p>
            </div>
          );
        })}
      </div>
    </PageContainer>
  );
}
