import { useEffect, useRef, useState } from 'react';
import { Phone, Truck } from 'lucide-react';
import { VEHICLE_IMAGES } from '../../constants/images';
import { formatPhoneLink } from '../../utils/formatters';
import { Button } from '../common/Button';

const HERO_SLIDES = [
  {
    id: 1,
    badge: 'Zero Brokerage',
    titleStart: 'Find the ',
    titleHighlight: 'Perfect',
    titleEnd: ' Tempo',
    subtitle: 'Direct owner calls for shifting & goods.',
    phone: '+91 98765 43210',
    image: VEHICLE_IMAGES.pickup,
    alt: 'Commercial Pickup Tempo in Surat',
  },
  {
    id: 2,
    badge: '12–26 Seater Fleet',
    titleStart: 'Group Trip? ',
    titleHighlight: 'Book',
    titleEnd: ' Traveller',
    subtitle: 'Family tours, picnics & wedding rides.',
    phone: '+91 98245 77661',
    image: VEHICLE_IMAGES.traveller,
    alt: 'Force Tempo Traveller in Surat',
  },
  {
    id: 3,
    badge: 'City Goods Carrier',
    titleStart: 'Need a ',
    titleHighlight: 'Mini Tempo',
    titleEnd: '?',
    subtitle: 'Fast 1BHK shifting across Surat lanes.',
    phone: '+91 98791 44556',
    image: VEHICLE_IMAGES.mini,
    alt: 'Mini Tempo Rental in Surat',
  },
];

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleTouchStart = (e) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
      } else {
        setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
      }
    }
    setIsPaused(false);
  };

  return (
    <section
      className="relative overflow-hidden bg-[#111318] text-white shadow-md"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-label="Featured Tempo Promotions"
    >
      <div
        className="flex transition-transform duration-500 ease-out will-change-transform"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {HERO_SLIDES.map((slide) => (
          <div
            key={slide.id}
            className="relative flex min-h-[198px] min-w-full items-center overflow-hidden min-[360px]:min-h-[214px]"
          >
            {/* Right-Anchored Flipped Tempo Photo (matches Desktop Hero style) */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-[64%]">
              <img
                src={slide.image}
                alt={slide.alt}
                className="h-full w-full -scale-x-100 object-cover object-[50%_58%]"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#111318] via-[#111318]/65 via-25% to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111318]/75 via-transparent to-[#111318]/30" />
            </div>

            {/* Selective Blur Behind Left Copy */}
            <div className="pointer-events-none absolute inset-0 backdrop-blur-[6px] [mask-image:linear-gradient(to_right,black_0%,black_38%,transparent_58%)] [-webkit-mask-image:linear-gradient(to_right,black_0%,black_38%,transparent_58%)]" />

            {/* Left Readability Scrim */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#111318] via-[#111318]/88 via-[44%] to-transparent" />

            {/* Foreground Copy & CTA */}
            <div className="relative z-10 max-w-[56%] px-3.5 pb-8 pt-4 min-[360px]:px-4">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[9.5px] font-bold text-secondary shadow-xs">
                <Truck size={10.5} />
                <span>{slide.badge}</span>
              </span>

              <h1 className="mt-2 text-[17px] font-bold leading-[1.18] tracking-tight text-white min-[360px]:text-[19px]">
                {slide.titleStart}
                <span className="text-primary">{slide.titleHighlight}</span>
                {slide.titleEnd}
              </h1>

              <p className="mt-1.5 text-[10.5px] leading-snug text-gray-300 min-[360px]:text-[11px]">
                {slide.subtitle}
              </p>

              <div className="mt-3">
                <a href={formatPhoneLink(slide.phone)} className="inline-block">
                  <Button variant="primary" size="sm" icon={<Phone size={13} />}>
                    Call Now
                  </Button>
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Slide Dots */}
      <div
        className="absolute bottom-2.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5"
        role="tablist"
        aria-label="Slide pagination"
      >
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-1.5 cursor-pointer rounded-full border-0 p-0 transition-all ${
              idx === activeIndex ? 'w-5 bg-primary' : 'w-1.5 bg-white/35'
            }`}
            onClick={() => setActiveIndex(idx)}
          />
        ))}
      </div>
    </section>
  );
}
