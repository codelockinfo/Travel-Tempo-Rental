import { useState } from 'react';
import { User } from 'lucide-react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { RatingStars } from '../common/RatingStars';
import { Textarea } from '../common/Textarea';
import { ImageUploader } from './ImageUploader';

export function ReviewForm({ onSubmit }) {
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(4);
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError('Please write your review before submitting.');
      return;
    }
    setError('');
    onSubmit?.({
      reviewerName: reviewerName.trim() || 'Happy Customer',
      rating,
      comment: comment.trim(),
      photo: photos[0] || null,
    });
    setReviewerName('');
    setComment('');
    setPhotos([]);
    setRating(5);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Your Rating</label>
        <RatingStars interactive rating={rating} onChange={setRating} size={28} />
      </div>

      <Input
        id="reviewerName"
        label="Your Name"
        placeholder="Enter your name"
        icon={<User size={16} />}
        value={reviewerName}
        onChange={(e) => setReviewerName(e.target.value)}
      />

      <Textarea
        id="reviewComment"
        label="Your Review"
        placeholder="Write your review here..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        error={error}
      />

      <ImageUploader
        images={photos}
        onChange={setPhotos}
        maxFiles={1}
        label="Add Photo (Optional)"
      />

      <Button type="submit" variant="primary" size="lg" fullWidth>
        Submit Review
      </Button>
    </form>
  );
}
