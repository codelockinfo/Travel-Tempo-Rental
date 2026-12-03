import { useState } from 'react';

export function ImageGallery({ images = [], alt = 'Tempo photo', overlayTop = null }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentImage = images[activeIndex] || images[0];

  return (
    <div>
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-b-3xl bg-secondary lg:rounded-3xl">
        {currentImage && (
          <img src={currentImage} alt={alt} className="h-full w-full object-cover" />
        )}
        {overlayTop && (
          <div className="absolute left-3.5 right-3.5 top-3.5 flex justify-between">
            {overlayTop}
          </div>
        )}
        {images.length > 0 && (
          <div className="absolute bottom-3.5 right-3.5 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
            {activeIndex + 1}/{images.length}
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto px-3.5 pt-2.5 no-scrollbar lg:px-0">
          {images.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 ${
                idx === activeIndex ? 'border-primary' : 'border-transparent'
              }`}
            >
              <img src={src} alt={`${alt} ${idx + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
