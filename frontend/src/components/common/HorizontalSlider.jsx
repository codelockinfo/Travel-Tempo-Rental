import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Horizontal card slider with prev/next buttons, snap scrolling, and progress dots.
 */
export function HorizontalSlider({
  title,
  resetKey,
  itemCount = 0,
  children,
  className = '',
}) {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;

    setCanScrollLeft(left > 4);
    setCanScrollRight(maxScroll - left > 4);

    if (maxScroll <= 4 || el.clientWidth <= 0) {
      setTotalPages(1);
      setActivePage(0);
      return;
    }

    const pages = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth));
    const progress = left / maxScroll;
    const current = Math.min(pages - 1, Math.round(progress * (pages - 1)));

    setTotalPages(pages);
    setActivePage(current);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;

    el.scrollTo({ left: 0, behavior: 'auto' });
    const raf = requestAnimationFrame(updateScrollState);
    return () => cancelAnimationFrame(raf);
  }, [resetKey, itemCount, updateScrollState]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;

    updateScrollState();
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(el);
    window.addEventListener('resize', updateScrollState);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState]);

  const scrollByStep = (direction) => {
    const el = trackRef.current;
    if (!el) return;

    const step = Math.max(280, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const scrollToPage = (pageIndex) => {
    const el = trackRef.current;
    if (!el || totalPages <= 1) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const targetLeft = (pageIndex / (totalPages - 1)) * maxScroll;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  const hasOverflow = canScrollLeft || canScrollRight;

  const navButtonClass = (enabled) =>
    `inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
      enabled
        ? 'cursor-pointer border-border-light bg-white text-secondary shadow-xs hover:border-primary hover:bg-primary'
        : 'cursor-not-allowed border-border-light/60 bg-white/60 text-muted/40'
    }`;

  return (
    <div className={className}>
      {title && <div className="mb-3 text-sm font-bold text-secondary">{title}</div>}

      <div
        ref={trackRef}
        onScroll={updateScrollState}
        className="no-scrollbar -mx-1 -my-3 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-1 py-3"
      >
        {children}
      </div>

      {hasOverflow && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            disabled={!canScrollLeft}
            aria-label="Previous vehicles"
            className={navButtonClass(canScrollLeft)}
          >
            <ChevronLeft size={16} strokeWidth={2.3} />
          </button>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const isActive = idx === activePage;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => scrollToPage(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`h-2 cursor-pointer rounded-full border-0 p-0 transition-all duration-200 ${
                      isActive
                        ? 'w-6 bg-primary'
                        : 'w-2 bg-border-light hover:bg-primary/60'
                    }`}
                  />
                );
              })}
            </div>
          )}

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
  );
}
