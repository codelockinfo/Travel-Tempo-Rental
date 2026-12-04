import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { translateVehicleType } from '../../i18n/i18n';

const AUTO_SCROLL_SPEED_PX_PER_SEC = 32;

/**
 * Category filter bar with a fixed "All Tempos" button and a button-free
 * auto-sliding, drag-and-swipe scrollable tab strip.
 */
export function CategoryTabSlider({
  allLabel,
  tabs = [],
  activeTab,
  onSelect,
  className = 'mb-5',
}) {
  const { t } = useTranslation();
  const trackRef = useRef(null);
  const firstSetRef = useRef(null);
  const isPausedRef = useRef(false);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });

  const [hasOverflow, setHasOverflow] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const measureOverflow = useCallback(() => {
    const track = trackRef.current;
    const firstSet = firstSetRef.current;
    if (!track || !firstSet) return;

    const overflows = firstSet.scrollWidth > track.clientWidth + 4;
    setHasOverflow(overflows);
    if (!overflows) {
      track.scrollLeft = 0;
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const firstSet = firstSetRef.current;
    if (!track || !firstSet) return undefined;

    measureOverflow();
    const observer = new ResizeObserver(measureOverflow);
    observer.observe(track);
    observer.observe(firstSet);
    window.addEventListener('resize', measureOverflow);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measureOverflow);
    };
  }, [tabs, measureOverflow]);

  useEffect(() => {
    if (!hasOverflow) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let carry = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const track = trackRef.current;
      const firstSet = firstSetRef.current;

      if (track && firstSet && !isPausedRef.current && !dragStateRef.current.active) {
        const loopWidth = firstSet.scrollWidth;
        if (loopWidth > 0) {
          carry += AUTO_SCROLL_SPEED_PX_PER_SEC * dt;
          const step = Math.floor(carry);
          if (step >= 1) {
            carry -= step;
            let next = track.scrollLeft + step;
            if (next >= loopWidth) {
              next -= loopWidth;
            }
            track.scrollLeft = next;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [hasOverflow]);

  const handleMouseDown = (e) => {
    if (!hasOverflow || e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;

    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
      didDrag: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    const drag = dragStateRef.current;
    const track = trackRef.current;
    const firstSet = firstSetRef.current;
    if (!drag.active || !track) return;

    const deltaX = e.clientX - drag.startX;
    if (Math.abs(deltaX) > 5) {
      drag.didDrag = true;
    }

    let next = drag.startScrollLeft - deltaX;
    const loopWidth = firstSet?.scrollWidth || 0;
    if (hasOverflow && loopWidth > 0) {
      if (next < 0) next += loopWidth;
      else if (next >= loopWidth) next -= loopWidth;
    }
    track.scrollLeft = next;
  };

  const stopDragging = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    // Clear didDrag on next tick so click handler can inspect it synchronously
    setTimeout(() => {
      dragStateRef.current.didDrag = false;
    }, 0);
  };

  const handleTabClick = (cat) => {
    if (dragStateRef.current.didDrag) return;
    onSelect(cat);
  };

  const pillClasses = (isActive) =>
    `shrink-0 cursor-pointer select-none whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
      isActive
        ? 'border-primary bg-primary text-secondary shadow-sm'
        : 'border-border-light bg-white text-muted hover:border-secondary hover:text-secondary'
    }`;

  const renderTabList = (isClone = false) =>
    tabs.map((cat) => (
      <button
        key={isClone ? `${cat}-clone` : cat}
        type="button"
        tabIndex={isClone ? -1 : undefined}
        onClick={() => handleTabClick(cat)}
        className={pillClasses(activeTab === cat)}
      >
        {translateVehicleType(t, cat)}
      </button>
    ));

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Fixed "All Tempos" button (stays pinned outside slider) */}
      <button
        type="button"
        onClick={() => onSelect('All')}
        className={pillClasses(activeTab === 'All')}
      >
        {allLabel}
      </button>

      {tabs.length > 0 && (
        <>
          <span className="h-5 w-px shrink-0 bg-border-light" aria-hidden="true" />

          <div
            ref={trackRef}
            onMouseEnter={() => {
              isPausedRef.current = true;
            }}
            onMouseLeave={() => {
              isPausedRef.current = false;
              stopDragging();
            }}
            onFocus={() => {
              isPausedRef.current = true;
            }}
            onBlur={() => {
              isPausedRef.current = false;
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={stopDragging}
            onTouchStart={() => {
              isPausedRef.current = true;
            }}
            onTouchEnd={() => {
              isPausedRef.current = false;
            }}
            className={`no-scrollbar flex min-w-0 flex-1 items-center overflow-x-auto py-0.5 ${
              hasOverflow
                ? `${isDragging ? 'cursor-grabbing' : 'cursor-grab'} [mask-image:linear-gradient(to_right,transparent_0%,black_2%,black_96%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_2%,black_96%,transparent_100%)]`
                : ''
            }`}
          >
            <div ref={firstSetRef} className="flex shrink-0 items-center gap-2 pr-2">
              {renderTabList(false)}
            </div>

            {hasOverflow && (
              <div className="flex shrink-0 items-center gap-2 pr-2" aria-hidden="true">
                {renderTabList(true)}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
