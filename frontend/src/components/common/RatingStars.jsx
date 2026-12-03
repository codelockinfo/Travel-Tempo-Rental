import { Star } from 'lucide-react';

export function RatingStars({
  rating = 5,
  reviewCount = null,
  interactive = false,
  onChange,
  size = 14,
}) {
  if (interactive) {
    return (
      <div className="flex items-center gap-2.5" role="radiogroup" aria-label="Select rating">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= rating;
          return (
            <button
              key={star}
              type="button"
              className="cursor-pointer border-0 bg-transparent p-0.5 inline-flex"
              onClick={() => onChange?.(star)}
              aria-label={`${star} star`}
            >
              <Star
                size={size}
                fill={filled ? '#FFB900' : '#E5E7EB'}
                color={filled ? '#FFB900' : '#D1D5DB'}
              />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 text-xs text-muted">
      <Star size={size} fill="#FFB900" color="#FFB900" />
      <span className="font-bold text-secondary">{Number(rating).toFixed(1)}</span>
      {reviewCount !== null && <span>({reviewCount} reviews)</span>}
    </div>
  );
}
