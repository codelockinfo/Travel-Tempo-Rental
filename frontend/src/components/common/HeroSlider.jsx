import { useEffect, useRef, useState } from 'react';
import { Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { VEHICLE_IMAGES } from '../../constants/images';
import { formatPhoneLink } from '../../utils/formatters';
import { Button } from '../common/Button';
const HERO_SLIDES = [
  {
    id: 1,
    titleKey: 'home.heroSlides.s1Title',
    phone: '+91 98765 43210',
    image: VEHICLE_IMAGES.mini,
    alt: 'Mini Tempo Rental in Surat',
  },
  {
    id: 2,
    titleKey: 'home.heroSlides.s2Title',
    phone: '+91 98245 77661',
    image: VEHICLE_IMAGES.traveller,
    alt: 'Force Tempo Traveller in Surat',
  },
  {
    id: 3,
    titleKey: 'home.heroSlides.s3Title',
    phone: '+91 98791 44556',
    image: VEHICLE_IMAGES.pickup,
    alt: 'Commercial Pickup Tempo in Surat',
  },
];

export function HeroSlider() {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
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
      className="relative overflow-hidden rounded-b-3xl bg-gradient-to-br from-dark-surface via-[#262930] to-[#3A3214] py-3.5 text-white shadow-sm"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-label="Featured Tempo Promotions"
    >
      <div
        className="flex transition-transform duration-400 ease-out will-change-transform"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {HERO_SLIDES.map((slide) => (
          <div key={slide.id} className="flex min-w-full items-center justify-between gap-2.5 px-3.5">
            <div className="min-w-0 flex-1">
              <h1 className="mb-3 text-[16px] min-[360px]:text-[19px] font-bold leading-snug text-white">
                {t(slide.titleKey)}
              </h1>
              <a href={formatPhoneLink(slide.phone)} className="inline-block">
                <Button variant="primary" size="sm" icon={<Phone size={14} />}>
                  {t('common.callNow')}
                </Button>
              </a>
            </div>
            <div className="h-[84px] w-[112px] min-[360px]:h-[100px] min-[360px]:w-[138px] shrink-0 overflow-hidden rounded-xl border-[1.5px] border-primary/45 bg-white/10">
              <img
                src={slide.image}
                alt={slide.alt}
                className="h-full w-full object-cover"
                draggable={false}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-center gap-1.5" role="tablist" aria-label="Slide pagination">
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-1.5 cursor-pointer rounded-full border-0 p-0 transition-all ${
              idx === activeIndex ? 'w-[18px] bg-primary' : 'w-1.5 bg-white/35'
            }`}
            onClick={() => setActiveIndex(idx)}
          />
        ))}
      </div>
    </section>
  );
}
