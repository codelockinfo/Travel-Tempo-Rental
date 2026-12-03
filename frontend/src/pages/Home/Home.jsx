import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  MapPin,
  Phone,
  PhoneCall,
  Quote,
  Search,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { HeroSlider } from '../../components/common/HeroSlider';
import { Loader } from '../../components/common/Loader';
import { SearchBar } from '../../components/common/SearchBar';
import { SectionHeading } from '../../components/common/SectionHeading';
import { VehicleCard } from '../../components/vehicle/VehicleCard';
import { APP_CONFIG } from '../../constants/appConfig';
import { VEHICLE_IMAGES } from '../../constants/images';
import { FAQ_ITEMS, SURAT_AREAS } from '../../constants/mockData';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

const POPULAR_CATEGORIES = [
  {
    name: 'Mini Tempo',
    capacity: '750–1000 Kg',
    useCase: 'Ideal for 1BHK house shifting, furniture & quick city parcels.',
    image: VEHICLE_IMAGES.mini,
  },
  {
    name: 'Tata Ace',
    capacity: '750 Kg',
    useCase: 'Compact carrier built for narrow Surat lanes & daily shop loads.',
    image: VEHICLE_IMAGES.mini,
  },
  {
    name: 'Pickup',
    capacity: '1250–1500 Kg',
    useCase: 'Open-body utility pickup for textile bales, hardware & crates.',
    image: VEHICLE_IMAGES.pickup,
  },
  {
    name: 'Tempo Traveller',
    capacity: '12–26 Seater',
    useCase: 'Comfortable group travel for family tours, picnics & weddings.',
    image: VEHICLE_IMAGES.traveller,
  },
];

const HEAVY_CARRIER_SIZES = [
  { name: '12 Ft', capacity: '1500 Kg' },
  { name: '14 Ft', capacity: '2000 Kg' },
  { name: '17 Ft', capacity: '2500 Kg+' },
];

const SURAT_AREA_HUBS = [
  { area: 'Adajan', subtitle: 'Canal Road, Pal & LP Savani' },
  { area: 'Udhna', subtitle: 'Udhna Darwaja & Industrial Zone' },
  { area: 'Varachha', subtitle: 'Hirabaug, Kapodra & Mini Bazar' },
  { area: 'Katargam', subtitle: 'Gajera Circle & Singanpor' },
  { area: 'Vesu', subtitle: 'VIP Road, Althan & University' },
  { area: 'Piplod', subtitle: 'Dumas Road & Gaurav Path' },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    icon: Search,
    badge: 'Find Nearby',
    title: 'Search Area & Tempo Size',
    description:
      'Pick your Surat area and choose Mini Tempo, Tata Ace, 12–17 Ft carrier, or Tempo Traveller.',
    actionLabel: 'Browse Nearby Tempos',
    route: ROUTES.NEARBY_TEMPOS,
  },
  {
    step: '02',
    icon: ShieldCheck,
    badge: 'Compare & Verify',
    title: 'Check Photos & Ratings',
    description:
      'Review real vehicle photos, load or seating capacity, distance, and local customer reviews.',
    actionLabel: 'Read Customer Reviews',
    route: ROUTES.REVIEWS,
  },
  {
    step: '03',
    icon: PhoneCall,
    badge: 'Direct Connect',
    title: 'Tap Call Now Directly',
    description:
      'Call the tempo owner straight on their phone, confirm pickup time & fare with 0% brokerage.',
    actionLabel: 'Find & Call Now',
    route: ROUTES.SEARCH_FILTER,
  },
];

export function Home() {
  const navigate = useNavigate();
  const { vehicles, vehiclesLoading, vehicleTypes, dbVehicleTypes, reviews, setFilters, requireMerchantAuth } = useAppContext();
  const heroVehicleTypeOptions = ['All', ...vehicleTypes];
  const [heroSearch, setHeroSearch] = useState({
    query: '',
    area: 'All Areas',
    vehicleType: 'All',
    minRating: 0,
  });
  const [featuredCategory, setFeaturedCategory] = useState('All');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const activeVehicles = vehicles.filter((v) => v.status === 'Active');
  const homeVehicles = activeVehicles.slice(0, 15);
  const featuredFiltered =
    featuredCategory === 'All'
      ? homeVehicles
      : homeVehicles.filter((v) => v.vehicleType === featuredCategory);
  const featuredTabs = ['All', ...new Set(homeVehicles.map((v) => v.vehicleType).filter(Boolean))];

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    setFilters((prev) => ({
      ...prev,
      query: heroSearch.query.trim(),
      area: heroSearch.area,
      vehicleType: heroSearch.vehicleType,
      minRating: Number(heroSearch.minRating),
    }));
    navigate(ROUTES.SEARCH_FILTER);
  };

  const handleAreaSelect = (area) => {
    setFilters((prev) => ({
      ...prev,
      query: '',
      vehicleType: 'All',
      area,
    }));
    navigate(ROUTES.SEARCH_FILTER);
  };

  return (
    <PageContainer mobileMode="home" flushTop>
      {/* ==================== MOBILE HOME (MATCHING FIGMA) ==================== */}
      <div className="lg:hidden">
        <HeroSlider />

        <div className="my-3 mb-4 px-[var(--mobile-container-padding)]">
          <SearchBar
            readOnly
            placeholder="Search tempo near you..."
            onClick={() => navigate(ROUTES.SEARCH_FILTER)}
            onFilterClick={() => navigate(ROUTES.SEARCH_FILTER)}
          />
        </div>

        <div className="px-[var(--mobile-container-padding)]">
          <SectionHeading
            title="Nearby Tempos"
            actionLabel="View All"
            actionTo={ROUTES.NEARBY_TEMPOS}
          />
          <div className="flex flex-col gap-3">
            {vehiclesLoading ? (
              <Loader label="Loading nearby tempos..." />
            ) : homeVehicles.length === 0 ? (
              <EmptyState
                title="No Tempos Available Yet"
                description="Tap + Add below to list the first tempo."
                action={
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
                  >
                    + Add Your Tempo
                  </Button>
                }
              />
            ) : (
              <>
                {homeVehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
                {activeVehicles.length > 15 && (
                  <div className="pt-2">
                    <Button
                      variant="outline"
                      size="md"
                      fullWidth
                      onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
                    >
                      View All Tempos ({activeVehicles.length}) →
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* ==================== DESKTOP RESPONSIVE EXPERIENCE ==================== */}
      <div className="hidden lg:block">
        {/* Full-Width Hero Banner */}
        <section className="relative left-1/2 -mt-6 flex min-h-[540px] w-screen -translate-x-1/2 items-center overflow-hidden bg-[#111318] text-white xl:min-h-[600px]">
          {/* Right-Anchored Tempo Photo (keeps whole vehicle uncropped on wide screens) */}
          <div className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[70%] xl:w-[64%]">
            <img
              src={VEHICLE_IMAGES.pickup}
              alt="Happy Traveller Tempo Rental Fleet"
              className="h-full w-full -scale-x-100 object-cover object-[50%_58%]"
            />
            {/* Smooth left-edge dark fade into text area */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#111318] via-[#111318]/65 via-25% to-transparent" />
            {/* Subtle top/bottom vignette for depth */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#111318]/75 via-transparent to-[#111318]/30" />
          </div>

          {/* Selective Blur behind text & seam, fading out before the tempo cab */}
          <div className="pointer-events-none absolute inset-0 backdrop-blur-[8px] [mask-image:linear-gradient(to_right,black_0%,black_34%,transparent_56%)] [-webkit-mask-image:linear-gradient(to_right,black_0%,black_34%,transparent_56%)]" />

          {/* Left Ambient Gradient Scrim for guaranteed text readability */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#111318] via-[#111318]/85 via-[38%] to-transparent" />

          <div className="relative mx-auto w-full max-w-[var(--desktop-container-max-width)] px-6 pb-28 pt-14 xl:pb-32 xl:pt-16">
            <div className="max-w-[560px]">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-secondary shadow-sm">
                <Truck size={14} /> Tempo Rental Near You
              </span>
              <h1 className="mb-4 text-[44px] font-bold leading-[1.1] tracking-tight text-white xl:text-[54px]">
                Find the Perfect
                <br />
                <span className="text-primary">Tempo Rental</span> Near You
              </h1>
              <p className="mb-7 max-w-[470px] text-[15px] leading-relaxed text-gray-300">
                Connect directly with trusted local tempo owners in Surat for shifting, commercial goods, and group travel — zero brokerage.
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
                >
                  <span className="inline-flex items-center gap-2">
                    <span>Find Tempo Near You</span>
                    <ArrowRight size={16} />
                  </span>
                </Button>
                <button
                  type="button"
                  onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
                  className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-white/35 bg-white/5 px-6 text-[15px] font-semibold text-white backdrop-blur-sm transition hover:border-primary hover:bg-primary/15 hover:text-primary active:scale-[0.98]"
                >
                  List Your Tempo
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Floating Segmented Search & Filter Bar */}
        <form
          onSubmit={handleHeroSearchSubmit}
          className="relative z-10 -mt-14 mb-12 rounded-3xl border border-border-light bg-white p-3.5 shadow-[0_22px_54px_rgba(17,17,17,0.15)] ring-1 ring-black/5"
        >
          <div className="grid grid-cols-[1.3fr_1fr_1fr_0.95fr_auto] items-center gap-2">
            {/* Search Query */}
            <label
              htmlFor="heroQuery"
              className="group flex cursor-text items-center gap-3.5 rounded-2xl px-4 py-3 transition hover:bg-body-bg focus-within:bg-body-bg focus-within:ring-2 focus-within:ring-primary/40"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-secondary transition group-focus-within:bg-primary">
                <Search size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">
                  Search Tempo
                </span>
                <input
                  id="heroQuery"
                  type="text"
                  value={heroSearch.query}
                  onChange={(e) =>
                    setHeroSearch((prev) => ({ ...prev, query: e.target.value }))
                  }
                  placeholder="Area or owner name..."
                  className="mt-0.5 w-full border-0 bg-transparent text-sm font-semibold text-secondary placeholder:font-normal placeholder:text-muted focus:outline-none"
                />
              </div>
            </label>

            {/* Pickup Area */}
            <div className="group relative flex items-center gap-3.5 border-l border-border-light px-4 py-3 transition hover:rounded-2xl hover:bg-body-bg focus-within:rounded-2xl focus-within:bg-body-bg focus-within:ring-2 focus-within:ring-primary/40">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-secondary transition group-focus-within:bg-primary">
                <MapPin size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="heroArea"
                  className="block text-[11px] font-bold uppercase tracking-wider text-muted"
                >
                  Pickup Area
                </label>
                <div className="relative mt-0.5 flex items-center">
                  <select
                    id="heroArea"
                    value={heroSearch.area}
                    onChange={(e) =>
                      setHeroSearch((prev) => ({ ...prev, area: e.target.value }))
                    }
                    className="w-full cursor-pointer appearance-none border-0 bg-transparent pr-5 text-sm font-semibold text-secondary focus:outline-none"
                  >
                    {SURAT_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-0 text-muted"
                  />
                </div>
              </div>
            </div>

            {/* Vehicle Type */}
            <div className="group relative flex items-center gap-3.5 border-l border-border-light px-4 py-3 transition hover:rounded-2xl hover:bg-body-bg focus-within:rounded-2xl focus-within:bg-body-bg focus-within:ring-2 focus-within:ring-primary/40">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-secondary transition group-focus-within:bg-primary">
                <Truck size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="heroVehicleType"
                  className="block text-[11px] font-bold uppercase tracking-wider text-muted"
                >
                  Vehicle Type
                </label>
                <div className="relative mt-0.5 flex items-center">
                  <select
                    id="heroVehicleType"
                    value={heroSearch.vehicleType}
                    onChange={(e) =>
                      setHeroSearch((prev) => ({ ...prev, vehicleType: e.target.value }))
                    }
                    className="w-full cursor-pointer appearance-none border-0 bg-transparent pr-5 text-sm font-semibold text-secondary focus:outline-none"
                  >
                    {heroVehicleTypeOptions.map((type) => (
                      <option key={type} value={type}>
                        {type === 'All' ? 'Any vehicle' : type}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-0 text-muted"
                  />
                </div>
              </div>
            </div>

            {/* Min Rating */}
            <div className="group relative flex items-center gap-3.5 border-l border-border-light px-4 py-3 transition hover:rounded-2xl hover:bg-body-bg focus-within:rounded-2xl focus-within:bg-body-bg focus-within:ring-2 focus-within:ring-primary/40">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-secondary transition group-focus-within:bg-primary">
                <Star size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="heroRating"
                  className="block text-[11px] font-bold uppercase tracking-wider text-muted"
                >
                  Min Rating
                </label>
                <div className="relative mt-0.5 flex items-center">
                  <select
                    id="heroRating"
                    value={heroSearch.minRating}
                    onChange={(e) =>
                      setHeroSearch((prev) => ({ ...prev, minRating: Number(e.target.value) }))
                    }
                    className="w-full cursor-pointer appearance-none border-0 bg-transparent pr-5 text-sm font-semibold text-secondary focus:outline-none"
                  >
                    <option value={0}>All ratings</option>
                    <option value={4.5}>4.5+ stars</option>
                    <option value={5}>5.0 stars</option>
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-0 text-muted"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="inline-flex h-[66px] cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-primary px-8 text-[15px] font-bold whitespace-nowrap text-secondary shadow-[0_8px_22px_rgba(255,185,0,0.38)] transition hover:bg-primary-hover active:scale-[0.98]"
            >
              <Search size={18} strokeWidth={2.5} />
              <span>Search Tempo</span>
            </button>
          </div>
        </form>

        {/* Featured Nearby Tempos */}
        <section className="pb-12 pt-2">
          <SectionHeading
            title="Featured Nearby Tempos"
            subtitle="Direct owner phone numbers with verified ratings"
            actionLabel="View All Tempos"
            actionTo={ROUTES.NEARBY_TEMPOS}
          />
          {featuredTabs.length > 1 && !vehiclesLoading && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {featuredTabs.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFeaturedCategory(cat)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                    featuredCategory === cat
                      ? 'border-primary bg-primary text-secondary shadow-sm'
                      : 'border-border-light bg-white text-muted hover:border-secondary hover:text-secondary'
                  }`}
                >
                  {cat === 'All' ? `All Tempos (${homeVehicles.length})` : cat}
                </button>
              ))}
            </div>
          )}
          {vehiclesLoading ? (
            <Loader label="Loading featured tempos..." />
          ) : featuredFiltered.length === 0 ? (
            <EmptyState
              title="No Tempos Available Yet"
              description="Register as a merchant and add your tempo to display it here."
              action={
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
                >
                  + Add Your Tempo
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-3 gap-5 xl:grid-cols-4">
                {featuredFiltered.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
              {activeVehicles.length > 15 && (
                <div className="mt-6 flex justify-center">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
                  >
                    View All Tempos ({activeVehicles.length}) →
                  </Button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Tempo Rental Across Surat */}
        <section className="mb-12 overflow-hidden rounded-3xl border-t-4 border-primary bg-gradient-to-br from-dark-surface via-[#1C2029] to-[#282214] p-8 text-white shadow-md xl:p-10">
          <div className="grid grid-cols-[0.85fr_1.15fr] items-center gap-8 xl:gap-12">
            <div>
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3.5 py-1 text-xs font-semibold text-primary">
                <MapPin size={13} /> Hyperlocal Coverage
              </span>
              <h2 className="text-3xl font-bold leading-tight text-white">
                Tempo Rental Across <span className="text-primary">Surat</span>
              </h2>
              <p className="mt-3 max-w-[440px] text-[14px] leading-relaxed text-gray-300">
                Select your neighborhood to find verified Mini Tempos, Tata Ace, commercial carriers, and Tempo Travellers stationed just minutes away.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => handleAreaSelect('All Areas')}
                >
                  <span className="inline-flex items-center gap-2">
                    <span>Explore All Surat Areas</span>
                    <ArrowRight size={15} />
                  </span>
                </Button>
                <span className="text-xs text-gray-400">
                  2–6 km avg. pickup radius
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3.5">
              {SURAT_AREA_HUBS.map((item) => {
                const count = activeVehicles.filter((v) => v.area === item.area).length;
                return (
                  <button
                    key={item.area}
                    type="button"
                    onClick={() => handleAreaSelect(item.area)}
                    className="group cursor-pointer rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-white/10"
                  >
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 text-primary transition group-hover:bg-primary group-hover:text-secondary">
                        <MapPin size={15} />
                      </span>
                      <ArrowUpRight
                        size={15}
                        className="text-gray-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                      />
                    </div>
                    <div className="text-[15px] font-bold text-white">{item.area}</div>
                    <p className="mt-0.5 line-clamp-1 text-[11.5px] text-gray-400">
                      {item.subtitle}
                    </p>
                    <div className="mt-2.5 text-[11px] font-semibold text-primary">
                      {count > 0
                        ? `${count} ${count === 1 ? 'tempo' : 'tempos'} active`
                        : 'Available nearby'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Popular Vehicle Categories */}
        <section className="pb-12">
          <SectionHeading
            title="Popular Vehicle Categories"
            subtitle="Choose the right tempo size for house shifting, commercial goods, or group travel"
            actionLabel="Explore All"
            actionTo={ROUTES.SEARCH_FILTER}
          />

          <div className="grid grid-cols-4 gap-5">
            {POPULAR_CATEGORIES.map((category, idx) => {
              const count = activeVehicles.filter((v) => v.vehicleType === category.name).length;
              const meta = dbVehicleTypes.find(
                (t) => t.name.toLowerCase() === category.name.toLowerCase()
              );
              const cardImage = meta?.image
                ? meta.image.startsWith('/uploads/')
                  ? `${BACKEND_ORIGIN}${meta.image}`
                  : meta.image
                : category.image;
              const cardCapacity = meta?.default_capacity || category.capacity;
              const cardDesc = meta?.description || category.useCase;

              return (
                <button
                  key={category.name}
                  type="button"
                  className="group relative cursor-pointer overflow-hidden rounded-2xl border border-border-light bg-white text-left shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary hover:shadow-lg animate-fade-slide-up"
                  style={{ animationDelay: `${idx * 90}ms` }}
                  onClick={() => {
                    setFilters((prev) => ({ ...prev, vehicleType: category.name }));
                    navigate(ROUTES.NEARBY_TEMPOS);
                  }}
                >
                  <div className="relative h-[135px] w-full overflow-hidden bg-gray-100">
                    <img
                      src={cardImage}
                      alt={category.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                    <span className="absolute left-3 bottom-3 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-secondary shadow-sm">
                      {cardCapacity}
                    </span>
                    <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-secondary shadow-sm transition group-hover:bg-primary">
                      <ArrowUpRight size={15} />
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15px] font-bold text-secondary">{category.name}</h3>
                      <span className="text-[11px] font-semibold text-primary-hover">
                        {count > 0 ? `${count} active` : 'Available'}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                      {cardDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Heavy Commercial Carrier Quick Bar */}
          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-border-light bg-white px-5 py-3.5 shadow-sm">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-secondary">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 text-secondary">
                <Truck size={16} />
              </span>
              <span>Need Larger Commercial Carriers?</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {HEAVY_CARRIER_SIZES.map((carrier) => (
                <button
                  key={carrier.name}
                  type="button"
                  onClick={() => {
                    setFilters((prev) => ({ ...prev, vehicleType: carrier.name }));
                    navigate(ROUTES.NEARBY_TEMPOS);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-light bg-body-bg px-3.5 py-1.5 text-xs font-semibold text-secondary transition hover:border-primary hover:bg-primary"
                >
                  <span>{carrier.name}</span>
                  <span className="text-[11px] font-normal text-muted">({carrier.capacity})</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setFilters((prev) => ({ ...prev, vehicleType: 'All' }));
                  navigate(ROUTES.SEARCH_FILTER);
                }}
                className="cursor-pointer rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
              >
                All Categories →
              </button>
            </div>
          </div>
        </section>

        {/* Simple 3-Step Direct Call Flow */}
        <section className="rounded-3xl border border-border-light bg-white p-8 shadow-sm xl:p-10">
          <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-2xl font-bold text-secondary xl:text-[28px]">
                Book a Tempo in 3 Easy Steps — Call Owner Directly
              </h2>
              <p className="mt-1 text-[13px] text-muted">
                No waiting for quotes or broker callbacks — find a tempo and call the owner in seconds.
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              icon={<PhoneCall size={15} />}
              onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
            >
              Find Tempo &amp; Call
            </Button>
          </div>

          <div className="relative grid grid-cols-3 gap-6">
            {/* Subtle connector line behind cards */}
            <div className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden border-t-2 border-dashed border-primary/40 lg:block" />

            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const IconComponent = item.icon;
              const isHighlight = idx === 2;
              return (
                <div
                  key={item.step}
                  className={`group relative flex flex-col justify-between rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg ${
                    isHighlight
                      ? 'border-primary/45 bg-gradient-to-br from-dark-surface to-[#232730] text-white'
                      : 'border-border-light bg-body-bg text-secondary hover:border-primary hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <div
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110 group-hover:rotate-3 ${
                          isHighlight
                            ? 'bg-primary text-secondary'
                            : 'bg-primary/15 text-secondary group-hover:bg-primary'
                        }`}
                      >
                        <IconComponent size={22} />
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isHighlight
                              ? 'bg-primary/20 text-primary'
                              : 'bg-white text-muted border border-border-light'
                          }`}
                        >
                          {item.badge}
                        </span>
                        <span
                          className={`text-lg font-bold ${
                            isHighlight ? 'text-primary' : 'text-muted/50 group-hover:text-primary-hover'
                          }`}
                        >
                          {item.step}
                        </span>
                      </div>
                    </div>

                    <h3
                      className={`mb-2 text-base font-bold ${
                        isHighlight ? 'text-white' : 'text-secondary'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`text-[13px] leading-relaxed ${
                        isHighlight ? 'text-gray-300' : 'text-muted'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(item.route)}
                    className={`mt-5 inline-flex w-fit cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-xs font-bold transition ${
                      isHighlight
                        ? 'text-primary hover:underline'
                        : 'text-secondary hover:text-primary-hover'
                    }`}
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-light bg-body-bg px-5 py-3.5 text-xs text-secondary">
            <div className="flex flex-wrap items-center gap-6">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <CheckCircle2 size={15} className="text-primary-hover" /> 0% Commission or Booking Fee
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <CheckCircle2 size={15} className="text-primary-hover" /> Direct Call with Owner
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <CheckCircle2 size={15} className="text-primary-hover" /> Confirm Pickup &amp; Fare Instantly
              </span>
            </div>
            <span className="font-semibold text-muted">Available across Surat, Gujarat</span>
          </div>
        </section>

        {/* Add Your Tempo Promo Banner */}
        <section className="mt-12 flex items-center justify-between gap-6 rounded-3xl bg-primary px-10 py-9 text-secondary shadow-sm">
          <div>
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-[11px] font-bold text-secondary">
              <Truck size={13} /> Zero Commission Partner Network
            </span>
            <h2 className="mb-1.5 text-[26px] font-bold">Own a Tempo or Traveller in Surat?</h2>
            <p className="text-[15px] text-secondary/85">
              Become a part of our growing Tempo Rental Network and receive direct customer calls.
            </p>
          </div>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
          >
            + Add Your Tempo
          </Button>
        </section>

        {/* Customer Testimonials */}
        <section className="py-12">
          <SectionHeading
            title="Customer Testimonials"
            subtitle="Real experiences from Surat customers"
            actionLabel="All Reviews"
            actionTo={ROUTES.REVIEWS}
          />
          <div className="grid grid-cols-3 gap-5">
            {reviews.slice(0, 3).map((review) => {
              const initial = (review.reviewerName || 'H').trim().charAt(0).toUpperCase();
              return (
                <div
                  key={review.id}
                  className="flex flex-col justify-between rounded-2xl border border-border-light bg-white p-5 shadow-sm transition hover:border-primary hover:shadow-md"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex gap-0.5">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} size={14} fill="#FFB900" color="#FFB900" />
                        ))}
                      </div>
                      <Quote size={18} className="text-primary/40" />
                    </div>
                    <p className="text-[13px] leading-relaxed text-gray-700">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border-light pt-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-secondary">
                        {initial}
                      </span>
                      <span className="text-[13px] font-bold text-secondary">
                        {review.reviewerName}
                      </span>
                    </div>
                    <span className="text-[11px] text-muted">{review.dateLabel}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive FAQ Section */}
        <section className="pb-10">
          <div className="rounded-3xl border border-border-light bg-white p-8 shadow-sm">
            <div className="grid grid-cols-[0.85fr_1.15fr] items-start gap-10">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-secondary">
                  Help Center
                </span>
                <h2 className="mt-2.5 text-2xl font-bold text-secondary">
                  Frequently Asked Questions
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">
                  Quick answers about booking a tempo on rent, calling owners directly, and listing your own vehicle in Surat.
                </p>
                <div className="mt-5">
                  <Link to={ROUTES.CONTACT}>
                    <Button variant="outline" size="md">
                      Still have questions? Contact Us →
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={item.question}
                      className={`overflow-hidden rounded-2xl border transition ${
                        isOpen ? 'border-primary bg-body-bg' : 'border-border-light bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-5 py-4 text-left"
                        aria-expanded={isOpen}
                      >
                        <span className="text-[14px] font-semibold text-secondary">
                          {item.question}
                        </span>
                        <ChevronDown
                          size={18}
                          className={`shrink-0 text-secondary transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-primary-hover' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-[13px] leading-relaxed text-muted">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
