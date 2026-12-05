import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Star, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { ReviewForm } from '../forms/ReviewForm';

export function ReviewPopup() {
  const { t } = useTranslation();
  const {
    isReviewPopupOpen,
    reviewPopupVehicleId,
    closeReviewPopup,
    addReview,
  } = useAppContext();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedType, setSubmittedType] = useState(null);

  useEffect(() => {
    if (!isReviewPopupOpen) return;
    setError('');
    setSubmittedType(null);
  }, [isReviewPopupOpen, reviewPopupVehicleId]);

  useEffect(() => {
    if (!isReviewPopupOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !submitting) closeReviewPopup();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isReviewPopupOpen, submitting, closeReviewPopup]);

  if (!isReviewPopupOpen) return null;

  const isVehicleReview = Boolean(reviewPopupVehicleId);

  const handleReviewSubmit = async (data) => {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      await addReview({
        vehicleId: isVehicleReview ? Number(reviewPopupVehicleId) : null,
        ...data,
      });
      setSubmittedType(isVehicleReview ? 'vehicle' : 'platform');
      setTimeout(() => {
        setSubmittedType(null);
        closeReviewPopup();
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-[var(--mobile-container-padding)]"
      onClick={() => !submitting && closeReviewPopup()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-popup-title"
    >
      <div
        className="max-h-[86vh] w-full max-w-[420px] overflow-y-auto rounded-[18px] bg-white p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-secondary">
              <Star size={16} fill="#FFB900" color="#FFB900" />
            </div>
            <h2 id="review-popup-title" className="text-[15px] font-bold text-secondary">
              {t('reviews.writeReviewTitle')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => !submitting && closeReviewPopup()}
            aria-label="Close review popup"
            className="inline-flex cursor-pointer items-center justify-center rounded-full border-0 bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
          >
            <X size={18} />
          </button>
        </div>

        {submittedType ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <div className="mx-auto mb-2.5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 size={22} />
            </div>
            <h3 className="text-base font-bold text-secondary">{t('reviews.thankYouTitle')}</h3>
            <p className="mt-1 text-xs text-gray-700">
              {submittedType === 'vehicle'
                ? t('reviews.thankYouPublished')
                : t('reviews.thankYouPending')}
            </p>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {error}
              </div>
            )}

            <ReviewForm onSubmit={handleReviewSubmit} submitting={submitting} />
          </>
        )}
      </div>
    </div>
  );
}
