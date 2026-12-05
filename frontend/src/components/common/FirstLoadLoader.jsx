import { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import truckLoaderImg from '../../assets/images/tempowala-truck-loader.png';

const MIN_DISPLAY_MS = 650;
const MAX_WAIT_MS = 2200;
const FADE_OUT_MS = 350;

export function FirstLoadLoader() {
  const { siteSettingsLoaded, vehiclesLoading } = useAppContext();
  const [shouldRender, setShouldRender] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);
  const [minDelayDone, setMinDelayDone] = useState(false);
  const [maxTimeoutHit, setMaxTimeoutHit] = useState(false);

  useEffect(() => {
    const minTimer = setTimeout(() => setMinDelayDone(true), MIN_DISPLAY_MS);
    const maxTimer = setTimeout(() => setMaxTimeoutHit(true), MAX_WAIT_MS);

    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
  }, []);

  const initialDataReady = Boolean(siteSettingsLoaded && !vehiclesLoading);

  useEffect(() => {
    if (!shouldRender || fadingOut) return undefined;
    if (!(maxTimeoutHit || (minDelayDone && initialDataReady))) return undefined;

    setFadingOut(true);

    const unmountTimer = setTimeout(() => {
      setShouldRender(false);
    }, FADE_OUT_MS);

    return () => clearTimeout(unmountTimer);
  }, [shouldRender, fadingOut, minDelayDone, maxTimeoutHit, initialDataReady]);

  if (!shouldRender) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading TempoWala"
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black px-4 transition-opacity duration-300 ease-out ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center">
        <div className="rotate-[3deg]">
          <div className="animate-tempo-glide relative z-10 will-change-transform">
            <img
              src={truckLoaderImg}
              alt="TempoWala"
              className="h-36 w-auto -rotate-[3deg] object-contain sm:h-44"
            />
          </div>

          {/* Road Aligned Parallel Under the Truck Tires */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative -mt-5 h-7 w-[240px] overflow-hidden sm:-mt-6 sm:w-[290px]"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
            }}
          >
            {/* Perspective Road Surface */}
            <svg
              viewBox="0 0 290 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-full w-full"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="twRoadSurface" x1="0" y1="0" x2="0" y2="28" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#1A1A1A" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#090909" stopOpacity="0.4" />
                </linearGradient>
              </defs>
              <polygon points="24,4 274,4 290,26 0,26" fill="url(#twRoadSurface)" />
              <line x1="22" y1="4.5" x2="274" y2="4.5" stroke="#FFB900" strokeOpacity="0.28" strokeWidth="1" />
              <line x1="2" y1="25.5" x2="288" y2="25.5" stroke="#FFB900" strokeOpacity="0.18" strokeWidth="1" />
            </svg>

            {/* Animated Center Dashes Scrolling Right-to-Left (Forward Motion) */}
            <div className="absolute inset-x-0 top-[13px] h-[2.5px] -skew-x-[35deg] overflow-hidden">
              <div
                className="animate-road-dash h-full w-[220%] opacity-90"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to right, #FFB900 0px, #FFB900 14px, transparent 14px, transparent 28px)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
