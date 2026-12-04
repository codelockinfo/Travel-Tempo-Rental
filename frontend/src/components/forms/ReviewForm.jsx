import { useState } from 'react';
import { Mail, MapPin, Phone, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { RatingStars } from '../common/RatingStars';
import { Textarea } from '../common/Textarea';
import { ImageUploader } from './ImageUploader';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LETTERS_ONLY_NAME = /[^a-zA-Z\s.'-]/g;
const LETTERS_ONLY_CITY = /[^a-zA-Z\s.-]/g;

export function ReviewForm({ onSubmit, submitting = false }) {
  const { t } = useTranslation();
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerMobile, setReviewerMobile] = useState('');
  const [reviewerEmail, setReviewerEmail] = useState('');
  const [reviewerCity, setReviewerCity] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState({});

  const validateField = (field, rawValue) => {
    const val = String(rawValue ?? '');
    if (field === 'reviewerName') {
      const clean = val.trim();
      if (!clean) return 'Please enter your name.';
      const letterCount = (clean.match(/[a-zA-Z]/g) || []).length;
      if (letterCount < 2) return 'Name must contain at least 2 letters.';
      return '';
    }
    if (field === 'reviewerMobile') {
      const digits = val.replace(/\D/g, '');
      if (!digits) return 'Please enter your mobile number.';
      if (!/^[6-9]\d{9}$/.test(digits)) return 'Please enter a valid 10-digit mobile number.';
      return '';
    }
    if (field === 'reviewerEmail') {
      const clean = val.trim();
      if (clean && !EMAIL_REGEX.test(clean)) return 'Please enter a valid email address.';
      return '';
    }
    if (field === 'reviewerCity') {
      const clean = val.trim();
      if (clean && (clean.match(/[a-zA-Z]/g) || []).length < 2) {
        return 'City name must be at least 2 letters.';
      }
      return '';
    }
    if (field === 'comment') {
      const clean = val.trim();
      if (!clean) return 'Please write your review.';
      if (clean.length < 5) return 'Review must be at least 5 characters.';
      return '';
    }
    return '';
  };

  const handleBlur = (field, value) => {
    const msg = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {
      reviewerName: validateField('reviewerName', reviewerName),
      reviewerMobile: validateField('reviewerMobile', reviewerMobile),
      reviewerEmail: validateField('reviewerEmail', reviewerEmail),
      reviewerCity: validateField('reviewerCity', reviewerCity),
      comment: validateField('comment', comment),
    };

    const filteredErrors = Object.fromEntries(
      Object.entries(nextErrors).filter(([, msg]) => Boolean(msg))
    );

    if (Object.keys(filteredErrors).length > 0) {
      setErrors(filteredErrors);
      return;
    }

    setErrors({});
    onSubmit?.({
      reviewerName: reviewerName.trim(),
      reviewerMobile: reviewerMobile.replace(/\D/g, ''),
      reviewerEmail: reviewerEmail.trim(),
      reviewerCity: reviewerCity.trim(),
      rating,
      comment: comment.trim(),
      photos,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-3 flex items-center justify-between rounded-xl border border-border-light bg-body-bg/60 px-3 py-2">
        <label className="text-xs font-semibold text-secondary">
          {t('reviews.yourRating')} <span className="text-red-500">*</span>
        </label>
        <RatingStars interactive rating={rating} onChange={setRating} size={22} />
      </div>

      <div className="grid grid-cols-2 gap-x-2.5">
        <Input
          id="reviewerName"
          label={t('reviews.yourName')}
          required
          maxLength={60}
          placeholder={t('reviews.yourNamePlaceholder')}
          icon={<User size={15} />}
          value={reviewerName}
          onChange={(e) => {
            const cleaned = e.target.value.replace(LETTERS_ONLY_NAME, '');
            setReviewerName(cleaned);
            if (errors.reviewerName) setErrors((p) => ({ ...p, reviewerName: '' }));
          }}
          onBlur={() => handleBlur('reviewerName', reviewerName)}
          error={errors.reviewerName}
        />

        <Input
          id="reviewerMobile"
          label={t('addTempo.mobileNumber')}
          required
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder={t('addTempo.mobileNumberPlaceholder')}
          icon={<Phone size={15} />}
          value={reviewerMobile}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
            setReviewerMobile(digits);
            if (errors.reviewerMobile) setErrors((p) => ({ ...p, reviewerMobile: '' }));
          }}
          onBlur={() => handleBlur('reviewerMobile', reviewerMobile)}
          error={errors.reviewerMobile}
        />
      </div>

      <div className="grid grid-cols-2 gap-x-2.5">
        <Input
          id="reviewerEmail"
          label={t('reviews.emailLabel')}
          type="email"
          maxLength={120}
          placeholder={t('reviews.emailPlaceholder')}
          icon={<Mail size={15} />}
          value={reviewerEmail}
          onChange={(e) => {
            const cleaned = e.target.value.replace(/\s/g, '');
            setReviewerEmail(cleaned);
            if (errors.reviewerEmail) setErrors((p) => ({ ...p, reviewerEmail: '' }));
          }}
          onBlur={() => handleBlur('reviewerEmail', reviewerEmail)}
          error={errors.reviewerEmail}
        />

        <Input
          id="reviewerCity"
          label={t('settings.city')}
          maxLength={60}
          placeholder={t('reviews.cityPlaceholder')}
          icon={<MapPin size={15} />}
          value={reviewerCity}
          onChange={(e) => {
            const cleaned = e.target.value.replace(LETTERS_ONLY_CITY, '');
            setReviewerCity(cleaned);
            if (errors.reviewerCity) setErrors((p) => ({ ...p, reviewerCity: '' }));
          }}
          onBlur={() => handleBlur('reviewerCity', reviewerCity)}
          error={errors.reviewerCity}
        />
      </div>

      <Textarea
        id="reviewComment"
        label={t('reviews.yourReview')}
        required
        rows={2}
        className="!min-h-[66px]"
        maxLength={1000}
        placeholder={t('reviews.reviewPlaceholder')}
        value={comment}
        onChange={(e) => {
          setComment(e.target.value);
          if (errors.comment) setErrors((p) => ({ ...p, comment: '' }));
        }}
        onBlur={() => handleBlur('comment', comment)}
        error={errors.comment}
      />

      <ImageUploader
        images={photos}
        onChange={setPhotos}
        maxFiles={5}
        label={t('reviews.addPhoto')}
      />

      <Button type="submit" variant="primary" size="md" fullWidth loading={submitting}>
        {submitting ? t('reviews.submitting') : t('reviews.submitReview')}
      </Button>
    </form>
  );
}
