import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Horizontal card slider with top prev/next buttons and snap scrolling.
 */
export function HorizontalSlider({
  title,
  headerLeft = null,
  resetKey,
  itemCount = 0,
  children,
  className = '',
}) {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;

    setCanScrollLeft(left > 4);
    setCanScrollRight(maxScroll - left > 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || itemCount === 0) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return undefined;
    }

    el.scrollTo({ left: 0, behavior: 'auto' });
    const raf = requestAnimationFrame(updateScrollState);
    return () => cancelAnimationFrame(raf);
  }, [resetKey, itemCount, updateScrollState]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || itemCount === 0) return undefined;

    updateScrollState();
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(el);
    window.addEventListener('resize', updateScrollState);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [itemCount, updateScrollState]);

  const scrollByStep = (direction) => {
    const el = trackRef.current;
    if (!el) return;

    const step = Math.max(280, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const hasOverflow = canScrollLeft || canScrollRight;

  const navButtonClass = (enabled) =>
    `inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
      enabled
        ? 'cursor-pointer border-border-light bg-white text-secondary shadow-xs hover:border-primary hover:bg-primary'
        : 'cursor-not-allowed border-border-light/60 bg-white/60 text-muted/40'
    }`;

  const hasHeaderContent = Boolean(title || headerLeft || hasOverflow);

  return (
    <div className={className}>
      {hasHeaderContent && (
        <div
          className={`mb-4 flex items-center gap-4 ${
            title || headerLeft ? 'justify-between' : 'justify-end'
          }`}
        >
          {headerLeft ? (
            <div className="min-w-0 flex-1">{headerLeft}</div>
          ) : (
            title && <div className="text-sm font-bold text-secondary">{title}</div>
          )}

          {hasOverflow && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByStep(-1)}
                disabled={!canScrollLeft}
                aria-label="Previous vehicles"
                className={navButtonClass(canScrollLeft)}
              >
                <ChevronLeft size={16} strokeWidth={2.3} />
              </button>
              <button
                type="button"
                onClick={() => scrollByStep(1)}
                disabled={!canScrollRight}
                aria-label="Next vehicles"
                className={navButtonClass(canScrollRight)}
              >
                <ChevronRight size={16} strokeWidth={2.3} />
              </button>
            </div>
          )}
        </div>
      )}

      {itemCount > 0 && (
        <div
          ref={trackRef}
          onScroll={updateScrollState}
          className="no-scrollbar -mx-1 -my-3 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-1 py-3"
        >
          {children}
        </div>
      )}
    </div>
  );
}
