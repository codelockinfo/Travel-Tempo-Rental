import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  MapPin,
  Menu,
  PhoneCall,
  Search,
  Star,
  Truck,
  Wifi,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../../constants/appConfig';
import { VEHICLE_IMAGES } from '../../constants/images';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { isFlutterWebView } from '../../utils/nativeBridge';

const MINI_CATEGORIES = [
  { label: 'Mini', image: VEHICLE_IMAGES.mini },
  { label: 'Ace', image: VEHICLE_IMAGES.mini },
  { label: 'Pickup', image: VEHICLE_IMAGES.pickup },
  { label: 'Traveller', image: VEHICLE_IMAGES.traveller },
];

function GooglePlayButton({ onClick, subtitle, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex min-w-[200px] cursor-pointer items-center gap-3 rounded-2xl bg-primary px-5 py-3.5 text-left text-secondary shadow-[0_12px_26px_rgba(255,185,0,0.34)] transition duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-[0_16px_32px_rgba(255,185,0,0.44)] active:scale-[0.98]"
    >
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M3.6 2.3A1.5 1.5 0 0 0 3 3.5v17a1.5 1.5 0 0 0 .6 1.2l.1.1 9.5-9.5v-.2L3.7 2.2l-.1.1z"
          />
          <path
            fill="#34A853"
            d="M16.4 15.1 13.2 12v-.2l3.2-3.2.1.1 3.8 2.2c1.1.6 1.1 1.6 0 2.2l-3.8 2.1-.1-.1z"
          />
          <path
            fill="#FBBC05"
            d="M16.5 15 13.2 12 3.6 21.7c.4.4 1 .4 1.7 0l11.2-6.7z"
          />
          <path
            fill="#EA4335"
            d="M16.5 9 5.3 2.3c-.7-.4-1.3-.3-1.7 0L13.2 12l3.3-3z"
          />
        </svg>
      </span>
      <div>
        <div className="text-[10px] font-bold uppercase tracking-wider text-secondary/75">
          {subtitle}
        </div>
        <div className="text-[15px] font-bold leading-tight text-secondary">{title}</div>
      </div>
    </button>
  );
}

function AppStoreButton({ onClick, subtitle, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex min-w-[200px] cursor-pointer items-center gap-3 rounded-2xl bg-[#111318] px-5 py-3.5 text-left text-white shadow-[0_12px_26px_rgba(17,17,17,0.18)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#1E222B] active:scale-[0.98]"
    >
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
        </svg>
      </span>
      <div>
        <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-300">
          {subtitle}
        </div>
        <div className="text-[15px] font-bold leading-tight text-white">{title}</div>
      </div>
    </button>
  );
}

function PhoneStatusBar({ dark = false }) {
  return (
    <div
      className={`flex items-center justify-between px-3 pt-1.5 pb-1 text-[8.5px] font-bold ${
        dark ? 'text-white' : 'text-secondary'
      }`}
    >
      <span>9:41</span>
      <span
        className={`h-3 w-12 rounded-full ${dark ? 'bg-black' : 'bg-[#171717]'}`}
        aria-hidden="true"
      />
      <span className="flex items-center gap-1">
        <Wifi size={9} />
        <span
          className={`inline-block h-2 w-3.5 rounded-[2px] border ${
            dark ? 'border-white/70 bg-white' : 'border-secondary/60 bg-secondary'
          }`}
        />
      </span>
    </div>
  );
}

/**
 * Light warm-gold mobile app banner with highlighted store buttons and
 * two clean flat crossed tall slim smartphones (Light + Dark screens).
 */
export function AppDownloadSection({ city = APP_CONFIG.defaultCity }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { siteName } = useAppContext();
  const [storeNotice, setStoreNotice] = useState('');

  if (isFlutterWebView()) {
    return null;
  }

  const handleStoreClick = (storeName) => {
    setStoreNotice(
      `${siteName} ${storeName} app is launching soon! Meanwhile, browse all verified tempos directly on mobile.`
    );
  };

  return (
    <section className="relative mb-12 overflow-hidden rounded-3xl border border-primary/35 bg-gradient-to-br from-[#FFFDF7] via-white to-[#FFF4CE] px-9 py-8 text-secondary shadow-[0_18px_50px_rgba(17,17,17,0.07)] xl:px-12 xl:py-9">
      {/* Soft Golden Ambient Glow */}
      <div className="pointer-events-none absolute right-14 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-primary/25 blur-3xl" />

      <div className="relative grid grid-cols-[1.08fr_0.92fr] items-center gap-8 xl:gap-10">
        {/* Left: Copy + Highlighted Store Buttons */}
        <div>
          <h2 className="text-[28px] font-bold leading-tight tracking-tight text-secondary xl:text-[32px]">
            {t('home.appSectionTitle')}
          </h2>

          <p className="mt-3 max-w-[475px] text-sm leading-relaxed text-muted">
            {t('home.appSectionDesc', { city })}
          </p>

          {/* Highlighted App Store & Play Store Buttons */}
          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <GooglePlayButton
              subtitle={t('home.appGetItOn')}
              title={t('home.appGooglePlay')}
              onClick={() => handleStoreClick('Android (Google Play)')}
            />
            <AppStoreButton
              subtitle={t('home.appDownloadOn')}
              title={t('home.appAppStore')}
              onClick={() => handleStoreClick('iOS (App Store)')}
            />
          </div>

          {storeNotice && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-primary/40 bg-primary/15 px-4 py-2.5 text-xs font-medium text-secondary">
              <span>{storeNotice}</span>
              <button
                type="button"
                onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
                className="shrink-0 cursor-pointer rounded-full bg-secondary px-3.5 py-1 text-[11px] font-bold text-white transition hover:bg-primary hover:text-secondary"
              >
                {t('home.step1Action')}
              </button>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-border-light/80 pt-4 text-xs font-semibold text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Star size={14} fill="#FFB900" color="#FFB900" /> 4.9★
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-primary-hover" /> {t('common.zeroBrokerage')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-primary-hover" /> {t('common.directCall')}
            </span>
          </div>
        </div>

        {/* Right: Two Tall Slim Flat Crossed Smartphones (Light Front-Left + Dark Back-Right) */}
        <div className="relative mx-auto flex h-[395px] w-full max-w-[390px] items-center justify-center xl:h-[415px] xl:max-w-[420px]">
          {/* Left Front Phone (Light Screen, Tilted Left) */}
          <div className="absolute left-3 top-2 z-20 flex h-[368px] w-[180px] -rotate-[7deg] flex-col overflow-hidden rounded-[32px] border-[5px] border-[#1A1D24] bg-white shadow-[0_24px_55px_rgba(17,17,17,0.24)] transition duration-500 hover:-rotate-[4deg] xl:left-4 xl:h-[388px] xl:w-[192px]">
            <PhoneStatusBar />

            <div className="flex flex-1 flex-col px-2.5 pb-2 pt-0.5">
              {/* Greeting & Search */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[7.5px] font-medium text-muted">Good Morning</div>
                  <div className="text-[10px] font-bold text-secondary">
                    {siteName}
                  </div>
                </div>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-body-bg text-secondary">
                  <Search size={10} />
                </span>
              </div>

              <div className="mt-2 text-[9.5px] font-bold text-secondary">
                What tempo do you need?
              </div>

              {/* 4 Circular Category Quick Icons */}
              <div className="mt-1.5 grid grid-cols-4 gap-1.5 text-center">
                {MINI_CATEGORIES.map((item) => (
                  <div key={item.label} className="flex flex-col items-center">
                    <span className="h-8 w-8 overflow-hidden rounded-full border border-border-light bg-body-bg p-0.5">
                      <img
                        src={item.image}
                        alt={item.label}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </span>
                    <span className="mt-0.5 text-[7px] font-semibold text-muted">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Popular Near You Card */}
              <div className="mt-2 flex items-center justify-between text-[9.5px] font-bold text-secondary">
                <span>Popular Near You</span>
                <span className="text-[8px] font-semibold text-primary-hover">View all</span>
              </div>

              <div className="mt-1 overflow-hidden rounded-xl border border-border-light bg-white shadow-xs">
                <div className="relative h-[86px] w-full overflow-hidden bg-gray-100 xl:h-[94px]">
                  <img
                    src={VEHICLE_IMAGES.mini}
                    alt="Tata Ace Gold"
                    className="h-full w-full object-cover object-center"
                  />
                  <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-white/95 px-1.5 py-0.5 text-[7.5px] font-bold text-secondary">
                    <Star size={7} fill="#FFB900" color="#FFB900" /> 4.9
                  </span>
                </div>
                <div className="p-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[9px] font-bold text-secondary">
                      Tata Ace Gold
                    </span>
                    <span className="shrink-0 rounded-full bg-primary/20 px-1.5 py-0.5 text-[7px] font-bold text-secondary">
                      750 Kg
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 text-[7.5px] text-muted">
                    <MapPin size={7.5} /> 0.2 km · Udhna, {city}
                  </div>
                </div>
              </div>

              {/* Top Rated Row */}
              <div className="mt-2 text-[9px] font-bold text-secondary">
                Top Rated Tempos
              </div>
              <div className="mt-1 grid flex-1 grid-cols-2 gap-1.5 overflow-hidden">
                <div className="overflow-hidden rounded-lg border border-border-light bg-gray-100">
                  <img
                    src={VEHICLE_IMAGES.pickup}
                    alt="Pickup Tempo"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-lg border border-border-light bg-gray-100">
                  <img
                    src={VEHICLE_IMAGES.traveller}
                    alt="Tempo Traveller"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Bottom Home Indicator */}
              <div className="mx-auto mt-1.5 h-1 w-12 rounded-full bg-gray-300" />
            </div>
          </div>

          {/* Right Back Phone (Dark Screen, Tilted Right) */}
          <div className="absolute right-3 top-4 z-10 flex h-[364px] w-[178px] rotate-[6deg] flex-col overflow-hidden rounded-[32px] border-[5px] border-[#1A1D24] bg-[#111318] text-white shadow-[0_22px_50px_rgba(17,17,17,0.28)] transition duration-500 hover:rotate-[3deg] xl:right-4 xl:h-[384px] xl:w-[190px]">
            <PhoneStatusBar dark />

            <div className="flex flex-1 flex-col px-3 pt-1.5">
              {/* Brand Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-primary text-secondary">
                    <Truck size={11} />
                  </span>
                  <span className="text-[9.5px] font-bold text-white">
                    {siteName}
                  </span>
                </div>
                <Menu size={11} className="text-gray-400" />
              </div>

              {/* Bold Editorial Headline */}
              <div className="mt-3 text-[16px] font-bold leading-[1.15] text-white xl:text-[17px]">
                Explore
                <br />
                <span className="text-primary">Tempos</span>
                <br />
                Near You
              </div>

              {/* White Search Pill */}
              <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-2.5 py-2 text-[8.5px] font-medium text-secondary shadow-sm">
                <span className="flex items-center gap-1.5 truncate text-muted">
                  <Search size={10} className="text-secondary" />
                  <span>{city} pickup area...</span>
                </span>
                <Menu size={10} className="shrink-0 text-secondary" />
              </div>

              {/* Showcase Photo Card */}
              <div className="relative mt-3 flex-1 overflow-hidden rounded-t-2xl">
                <img
                  src={VEHICLE_IMAGES.traveller}
                  alt="Tempo Traveller Fleet"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111318] via-transparent to-black/20" />
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
                  className="absolute bottom-3 left-2.5 right-2.5 flex cursor-pointer items-center justify-center gap-1 rounded-full bg-primary py-1.5 text-[9.5px] font-bold text-secondary shadow-md transition hover:bg-primary-hover"
                >
                  <PhoneCall size={10} /> Find &amp; Call
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
