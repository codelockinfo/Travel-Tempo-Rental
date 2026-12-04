import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Star, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { localizeDynamicText, translateVehicleType } from '../../i18n/i18n';
import { fetchPublicVehicles, normalizeVehicle } from '../../services/vehicleService';
import { Select } from './Select';
import { ReviewForm } from '../forms/ReviewForm';

export function ReviewPopup() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const {
    isReviewPopupOpen,
    reviewPopupVehicleId,
    closeReviewPopup,
    vehicles,
    addReview,
  } = useAppContext();

  const [fallbackVehicles, setFallbackVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const activeContextVehicles = vehicles.filter((v) => v.status === 'Active');
  const availableVehicles =
    activeContextVehicles.length > 0 ? activeContextVehicles : fallbackVehicles;

  useEffect(() => {
    if (!isReviewPopupOpen) return;
    setError('');
    setSubmitted(false);

    if (reviewPopupVehicleId) {
      setSelectedVehicleId(String(reviewPopupVehicleId));
    } else if (availableVehicles.length > 0) {
      setSelectedVehicleId((prev) =>
        availableVehicles.some((v) => String(v.id) === String(prev))
          ? prev
          : String(availableVehicles[0].id)
      );
    }
  }, [isReviewPopupOpen, reviewPopupVehicleId, availableVehicles.length]);

  useEffect(() => {
    if (!isReviewPopupOpen || activeContextVehicles.length > 0 || reviewPopupVehicleId) {
      return undefined;
    }
    let active = true;
    fetchPublicVehicles({ limit: 50 })
      .then((res) => {
        if (!active) return;
        const list = (res?.data?.vehicles || []).map((row) => normalizeVehicle(row));
        setFallbackVehicles(list);
        if (list.length > 0) {
          setSelectedVehicleId((prev) => prev || String(list[0].id));
        }
      })
      .catch(() => {
        // ignore fallback load failure
      });
    return () => {
      active = false;
    };
  }, [isReviewPopupOpen, activeContextVehicles.length, reviewPopupVehicleId]);

  useEffect(() => {
    if (!isReviewPopupOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !submitting) closeReviewPopup();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isReviewPopupOpen, submitting, closeReviewPopup]);

  if (!isReviewPopupOpen) return null;

  const targetId = reviewPopupVehicleId || selectedVehicleId;
  const selectedVehicle =
    vehicles.find((v) => String(v.id) === String(targetId)) ||
    availableVehicles.find((v) => String(v.id) === String(targetId)) ||
    null;

  const handleReviewSubmit = async (data) => {
    if (!selectedVehicle || submitting) {
      setError('Please select a tempo to review.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await addReview({
        vehicleId: selectedVehicle.id,
        ...data,
      });
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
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

        {submitted ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <div className="mx-auto mb-2.5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 size={22} />
            </div>
            <h3 className="text-base font-bold text-secondary">{t('reviews.thankYouTitle')}</h3>
            <p className="mt-1 text-xs text-gray-700">
              {t('reviews.thankYouPending')}
            </p>
          </div>
        ) : (
          <>
            {!reviewPopupVehicleId && (
              <Select
                id="popupReviewVehicle"
                label={t('reviews.selectTempo')}
                required
                value={selectedVehicleId}
                placeholder={t('reviews.chooseTempo')}
                options={availableVehicles.map((v) => ({
                  value: String(v.id),
                  label: `${localizeDynamicText(v.ownerName, lang)} (${translateVehicleType(t, v.vehicleName)}${v.area ? ` · ${localizeDynamicText(v.area, lang)}` : ''})`,
                }))}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
              />
            )}

            {error && (
              <div className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {error}
              </div>
            )}

            {availableVehicles.length === 0 && !selectedVehicle ? (
              <div className="rounded-xl bg-gray-50 p-4 text-center text-xs text-muted">
                {t('reviews.noActiveTempos')}
              </div>
            ) : (
              <ReviewForm onSubmit={handleReviewSubmit} submitting={submitting} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
