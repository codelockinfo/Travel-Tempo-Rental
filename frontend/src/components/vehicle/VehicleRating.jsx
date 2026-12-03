import { RatingStars } from '../common/RatingStars';

export function VehicleRating({ rating, reviewCount }) {
  return <RatingStars rating={rating} reviewCount={reviewCount} size={15} />;
}
