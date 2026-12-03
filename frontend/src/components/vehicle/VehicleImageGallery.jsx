import { ChevronLeft, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { IconButton } from '../common/IconButton';
import { ImageGallery } from '../common/ImageGallery';

export function VehicleImageGallery({ photos = [], alt = 'Tempo Photo', onShare }) {
  const navigate = useNavigate();

  return (
    <ImageGallery
      images={photos}
      alt={alt}
      overlayTop={
        <>
          <IconButton
            variant="glass"
            ariaLabel="Back"
            icon={<ChevronLeft size={18} />}
            onClick={() => navigate(-1)}
          />
          <IconButton
            variant="glass"
            ariaLabel="Share"
            icon={<Share2 size={17} />}
            onClick={onShare}
          />
        </>
      }
    />
  );
}
