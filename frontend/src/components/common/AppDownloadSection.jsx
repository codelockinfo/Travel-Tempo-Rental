import { useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Home as HomeIcon,
  MapPin,
  Navigation,
  PhoneCall,
  PlusCircle,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Truck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../../constants/appConfig';
import { VEHICLE_IMAGES } from '../../constants/images';
import { ROUTES } from '../../constants/routes';

const APP_FEATURES = [
  {
    icon: Navigation,
    title: 'Instant Nearby Radar',
    description: 'Auto-locates verified tempos around your Surat pickup point.',
  },
  {
    icon: PhoneCall,
    title: '1-Tap Direct Calling',
    description: 'Call tempo owners directly with zero middleman or commission.',
  },
  {
    icon: ShieldCheck,
    title: 'Real Photos & Reviews',
    description: 'Check vehicle capacity, photos, and local ratings before booking.',
  },
];

const PREVIEW_VEHICLES = [
  {
    key: 'Mini Tempo',
    tabLabel: 'Mini Tempo',
    name: 'Tata Ace Gold Goods Tempo',
    owner: 'Kiran Solanki',
    capacity: '750 Kg',
    area: 'Udhna, Surat',
    distance: '0.2 km',
    rating: '4.9',
    image: VEHICLE_IMAGES.mini,
  },
  {
    key: 'Pickup',
    tabLabel: 'Pickup',
    name: 'Bolero Maxx Pickup 1.5T',
    owner: 'Mahesh Desai',
    capacity: '1500 Kg',
    area: 'Adajan, Surat',
    distance: '1.4 km',
    rating: '4.8',
    image: VEHICLE_IMAGES.pickup,
  },
  {
    key: 'Traveller',
    tabLabel: 'Traveller',
    name: 'Force Urbania 14-Seater',
    owner: 'Rajesh Patel',
    capacity: '14 Seater',
    area: 'Piplod, Surat',
    distance: '2.1 km',
    rating: '5.0',
    image: VEHICLE_IMAGES.traveller,
  },
];

function GooglePlayBadge({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex cursor-pointer items-center gap-3 rounded-2xl border border-white/15 bg-white px-4 py-2.5 text-left text-secondary shadow-md transition hover:-translate-y-0.5 hover:bg-primary active:scale-[0.98]"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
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
      <div>
        <div className="text-[9.5px] font-semibold uppercase tracking-wider text-muted group-hover:text-secondary/80">
          Get it on
        </div>
        <div className="text-sm font-bold leading-tight text-secondary">Google Play</div>
      </div>
    </button>
  );
}

function AppStoreBadge({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex cursor-pointer items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-left text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-secondary active:scale-[0.98]"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 fill-current" aria-hidden="true">
        <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
      </svg>
      <div>
        <div className="text-[9.5px] font-medium uppercase tracking-wider text-gray-300 group-hover:text-secondary/80">
          Download on the
        </div>
        <div className="text-sm font-bold leading-tight">App Store</div>
      </div>
    </button>
  );
}

/**
 * Mobile app showcase and store download section for the Home page.
 */
export function AppDownloadSection({ city = APP_CONFIG.defaultCity }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(PREVIEW_VEHICLES[0].key);
  const [storeNotice, setStoreNotice] = useState('');

  const activePreview =
    PREVIEW_VEHICLES.find((item) => item.key === activeTab) || PREVIEW_VEHICLES[0];

  const handleStoreClick = (storeName) => {
    setStoreNotice(
      `${APP_CONFIG.appName} ${storeName} app is launching soon! Meanwhile, browse all verified tempos directly on our mobile-friendly web app.`
    );
  };

  return (
    <section className="relative mb-12 overflow-hidden rounded-3xl border-t-4 border-primary bg-gradient-to-br from-[#111318] via-[#171A21] to-[#262014] p-8 text-white shadow-lg xl:p-11">
      {/* Subtle Ambient Glows */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative grid grid-cols-[1.15fr_0.85fr] items-center gap-10 xl:gap-14">
        {/* Left Copy, Features & Store Buttons */}
        <div>
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <Smartphone size={13} /> Mobile Experience
          </span>

          <h2 className="text-3xl font-bold leading-tight text-white xl:text-[36px]">
            Book Tempos Faster with the{' '}
            <span className="text-primary">{APP_CONFIG.appName} App</span>
          </h2>

          <p className="mt-3 max-w-[540px] text-[14px] leading-relaxed text-gray-300">
            Find nearby Mini Tempos, Tata Ace, pickup trucks, and Tempo Travellers across {city} in seconds — live distance, verified fleet photos, and one-tap owner calls.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3.5">
            {APP_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition hover:border-primary/45 hover:bg-white/[0.07]"
                >
                  <span className="mb-2.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <Icon size={17} />
                  </span>
                  <h3 className="text-[13px] font-bold text-white">{feat.title}</h3>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-gray-400">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <GooglePlayBadge onClick={() => handleStoreClick('Android (Google Play)')} />
            <AppStoreBadge onClick={() => handleStoreClick('iOS (App Store)')} />
          </div>

          {storeNotice && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-primary/35 bg-primary/10 px-4 py-2.5 text-xs text-gray-100">
              <span>{storeNotice}</span>
              <button
                type="button"
                onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
                className="shrink-0 cursor-pointer rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-secondary transition hover:bg-primary-hover"
              >
                Browse Now
              </button>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-white/10 pt-4 text-xs text-gray-300">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Star size={14} fill="#FFB900" color="#FFB900" /> 4.9 Rated Experience
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CheckCircle2 size={14} className="text-primary" /> 0% Brokerage
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CheckCircle2 size={14} className="text-primary" /> Instant Owner Connect
            </span>
          </div>
        </div>

        {/* Right Interactive Mobile Phone Mockup */}
        <div className="relative flex items-center justify-center py-2">
          {/* Floating Top-Right Badge */}
          <div className="absolute right-2 top-6 z-20 rounded-2xl border border-white/15 bg-[#1B1F27]/95 px-3.5 py-2 shadow-xl backdrop-blur-md xl:right-6">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              Direct Calling
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-primary">
              <PhoneCall size={13} /> 0% Commission
            </div>
          </div>

          {/* Floating Bottom-Left Badge */}
          <div className="absolute bottom-8 left-0 z-20 rounded-2xl border border-primary/40 bg-primary px-3.5 py-2 text-secondary shadow-xl xl:left-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-secondary/75">
              Nearby Radius
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs font-bold">
              <MapPin size={13} /> {activePreview.distance} away
            </div>
          </div>

          {/* Phone Frame */}
          <div className="relative w-[290px] rounded-[38px] border-[6px] border-[#2B303C] bg-[#F8F9FB] p-2.5 text-secondary shadow-[0_28px_70px_rgba(0,0,0,0.55)]">
            {/* Top Speaker Notch */}
            <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-gray-300" />

            {/* App Header */}
            <div className="flex items-center justify-between rounded-2xl bg-[#111318] px-3 py-2.5 text-white">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-secondary">
                  <Truck size={14} />
                </span>
                <div>
                  <div className="text-[11px] font-bold leading-tight">
                    {APP_CONFIG.appName}
                  </div>
                  <div className="text-[9px] text-gray-400">{city}, Gujarat</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] font-semibold text-primary">
                <MapPin size={10} /> Live
              </span>
            </div>

            {/* Search Input Preview */}
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-border-light bg-white px-2.5 py-2 text-[11px] text-muted shadow-xs">
              <Search size={12} className="text-primary-hover" />
              <span>Search tempo in {city}...</span>
            </div>

            {/* Interactive Category Switcher */}
            <div className="mt-2 flex items-center gap-1.5">
              {PREVIEW_VEHICLES.map((item) => {
                const isActive = item.key === activeTab;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveTab(item.key)}
                    className={`flex-1 cursor-pointer rounded-full px-2 py-1 text-[10px] font-bold transition ${
                      isActive
                        ? 'bg-primary text-secondary shadow-xs'
                        : 'border border-border-light bg-white text-muted hover:text-secondary'
                    }`}
                  >
                    {item.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Featured Tempo Card inside Phone */}
            <div className="mt-2.5 overflow-hidden rounded-2xl border border-border-light bg-white shadow-sm">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                <img
                  src={activePreview.image}
                  alt={activePreview.name}
                  className="h-full w-full object-cover object-center"
                />
                <span className="absolute left-2 top-2 rounded-full bg-secondary/85 px-2 py-0.5 text-[9.5px] font-semibold text-white">
                  {activePreview.capacity}
                </span>
                <span className="absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-white/95 px-2 py-0.5 text-[9.5px] font-bold text-secondary">
                  <Star size={9} fill="#FFB900" color="#FFB900" /> {activePreview.rating}
                </span>
              </div>

              <div className="p-2.5">
                <div className="truncate text-xs font-bold text-secondary">
                  {activePreview.owner}
                </div>
                <div className="mt-0.5 truncate text-[10.5px] font-semibold text-primary-hover">
                  {activePreview.name}
                </div>
                <div className="mt-1 flex items-center gap-1 text-[10px] text-muted">
                  <MapPin size={10} />
                  <span>
                    {activePreview.distance} · {activePreview.area}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
                  className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary py-1.5 text-[11px] font-bold text-secondary transition hover:bg-primary-hover"
                >
                  <PhoneCall size={11} /> Call Now
                </button>
              </div>
            </div>

            {/* Mini Bottom Nav Bar */}
            <div className="mt-2.5 flex items-center justify-around rounded-2xl border border-border-light bg-white py-2 text-[9px] font-semibold text-muted">
              <span className="flex flex-col items-center gap-0.5 text-secondary">
                <HomeIcon size={12} className="text-primary-hover" /> Home
              </span>
              <span className="flex flex-col items-center gap-0.5">
                <Compass size={12} /> Nearby
              </span>
              <span className="flex flex-col items-center gap-0.5">
                <Search size={12} /> Filter
              </span>
              <span className="flex flex-col items-center gap-0.5">
                <PlusCircle size={12} /> Add
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
