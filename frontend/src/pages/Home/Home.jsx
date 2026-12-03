import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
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
import { GoogleBusinessCard } from '../../components/vehicle/GoogleBusinessCard';
import { VEHICLE_IMAGES } from '../../constants/images';
import { FAQ_ITEMS, SURAT_AREAS, VEHICLE_CATEGORIES } from '../../constants/mockData';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';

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
  const {
    selectedLocation,
    selectedCity,
    setIsLocationPopupOpen,
    vehicles,
    googleBusinesses,
    googleStatus,
    vehiclesLoading,
    reviews,
    setFilters,
    requireMerchantAuth,
  } = useAppContext();

  const locationTitle = selectedLocation.city || selectedCity;
  const [heroSearch, setHeroSearch] = useState({
    query: '',
    area: 'All Areas',
    vehicleType: 'All',
    minRating: 0,
  });
  const [featuredCategory, setFeaturedCategory] = useState('All');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [isTestimonialPaused, setIsTestimonialPaused] = useState(false);

  const activeVehicles = vehicles.filter((v) => v.status === 'Active');
  const homeVehicles = activeVehicles.slice(0, 15);
  const featuredFiltered =
    featuredCategory === 'All'
      ? homeVehicles
      : homeVehicles.filter((v) => v.vehicleType === featuredCategory);
  const featuredTabs = ['All', ...new Set(homeVehicles.map((v) => v.vehicleType).filter(Boolean))];
  const avgReviewRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
    : '5.0';
  const maxTestimonialIndex = Math.max(0, reviews.length - 3);
  const safeTestimonialIndex = Math.min(testimonialIndex, maxTestimonialIndex);

  useEffect(() => {
    if (maxTestimonialIndex <= 0 || isTestimonialPaused) return undefined;
    const timer = setInterval(() => {
      setTestimonialIndex((prev) => (prev >= maxTestimonialIndex ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [maxTestimonialIndex, isTestimonialPaused]);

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
            title={`Tempo Rentals in ${locationTitle}`}
            subtitle="Find trusted tempo rental services near your selected location."
            actionLabel="View All"
            actionTo={ROUTES.NEARBY_TEMPOS}
          />
          <div className="flex flex-col gap-3">
            {vehiclesLoading ? (
              <Loader label={`Searching tempos in ${locationTitle}...`} />
            ) : (
              <>
                {homeVehicles.length > 0 && (
                  <>
                    <div className="text-xs font-bold text-secondary">
                      Happy Traveller Vehicles ({activeVehicles.length})
                    </div>
                    {homeVehicles.map((vehicle) => (
                      <VehicleCard key={vehicle.id} vehicle={vehicle} />
                    ))}
                  </>
                )}

                {googleBusinesses.length > 0 && (
                  <div className="mt-2 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-secondary">
                        Other Nearby Rental Businesses ({googleBusinesses.length})
                      </span>
                      <span className="text-[10px] text-muted">Powered by Google</span>
                    </div>
                    {googleBusinesses.slice(0, 6).map((biz) => (
                      <GoogleBusinessCard key={biz.id} business={biz} />
                    ))}
                  </div>
                )}

                {homeVehicles.length === 0 && googleBusinesses.length === 0 && (
                  <EmptyState
                    title="No tempo rentals found in this area."
                    description={
                      googleStatus?.error
                        ? googleStatus.error
                        : 'Try searching nearby areas or selecting another city.'
                    }
                    action={
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setIsLocationPopupOpen(true)}
                      >
                        Change Location
                      </Button>
                    }
                  />
                )}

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
                    {VEHICLE_CATEGORIES.map((type) => (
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
            title={`Tempo Rentals in ${locationTitle}`}
            subtitle="Find trusted tempo rental services near your selected location."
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
            <Loader label={`Searching tempos in ${locationTitle}...`} />
          ) : (
            <>
              {featuredFiltered.length > 0 && (
                <>
                  <div className="mb-3 text-sm font-bold text-secondary">
                    Happy Traveller Vehicles ({featuredFiltered.length})
                  </div>
                  <div className="grid grid-cols-3 gap-5 xl:grid-cols-4">
                    {featuredFiltered.map((vehicle) => (
                      <VehicleCard key={vehicle.id} vehicle={vehicle} />
                    ))}
                  </div>
                </>
              )}

              {googleBusinesses.length > 0 && (
                <div className="mt-8">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-bold text-secondary">
                      Other Nearby Rental Businesses ({googleBusinesses.length})
                    </span>
                    <span className="text-xs text-muted">Source: Google Places</span>
                  </div>
                  <div className="grid grid-cols-3 gap-5 xl:grid-cols-4">
                    {googleBusinesses.slice(0, 6).map((biz) => (
                      <GoogleBusinessCard key={biz.id} business={biz} />
                    ))}
                  </div>
                </div>
              )}

              {featuredFiltered.length === 0 && googleBusinesses.length === 0 && (
                <EmptyState
                  title="No tempo rentals found in this area."
                  description={
                    googleStatus?.error
                      ? googleStatus.error
                      : 'Try selecting another city or adding your tempo.'
                  }
                  action={
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setIsLocationPopupOpen(true)}
                    >
                      Change Location
                    </Button>
                  }
                />
              )}
            </>
          )}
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
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                    <span className="absolute left-3 bottom-3 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-secondary shadow-sm">
                      {category.capacity}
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
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {category.useCase}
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

        {/* Full-Width Black Interactive FAQ Accordion Section */}
        <section className="relative left-1/2 mt-12 w-screen -translate-x-1/2 overflow-hidden bg-[#111318] py-16 text-white">
          <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative mx-auto max-w-[var(--desktop-container-max-width)] px-6">
            <div className="grid grid-cols-[0.82fr_1.18fr] items-start gap-12">
              {/* Left Info Column */}
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                  <HelpCircle size={13} /> Frequently Asked Questions
                </span>
                <h2 className="mt-3 text-3xl font-bold leading-tight text-white xl:text-[36px]">
                  Got Questions? <span className="text-primary">We&apos;ve Got Answers</span>
                </h2>
                <p className="mt-3 max-w-[440px] text-[14px] leading-relaxed text-gray-400">
                  Everything you need to know about finding nearby tempos, calling owners directly, and listing your vehicle in Surat.
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-gray-200">
                    <CheckCircle2 size={13} className="text-primary" /> 0% Brokerage
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-gray-200">
                    <PhoneCall size={13} className="text-primary" /> Direct Owner Calls
                  </span>
                </div>

                <div className="mt-7">
                  <Link to={ROUTES.CONTACT}>
                    <Button variant="primary" size="md">
                      <span className="inline-flex items-center gap-2">
                        <span>Still have questions? Contact Us</span>
                        <ArrowRight size={15} />
                      </span>
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Right Dark Accordion List */}
              <div className="flex flex-col gap-3">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  const stepNum = String(idx + 1).padStart(2, '0');
                  return (
                    <div
                      key={item.question}
                      className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                        isOpen
                          ? 'border-primary bg-white/[0.07] shadow-[0_10px_30px_rgba(255,185,0,0.08)]'
                          : 'border-white/10 bg-white/[0.03] hover:border-primary/45 hover:bg-white/[0.05]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-5 py-4 text-left"
                        aria-expanded={isOpen}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition ${
                              isOpen
                                ? 'bg-primary text-secondary'
                                : 'bg-white/10 text-gray-300'
                            }`}
                          >
                            {stepNum}
                          </span>
                          <span className="text-[14.5px] font-bold text-white">
                            {item.question}
                          </span>
                        </div>
                        <span
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                            isOpen
                              ? 'bg-primary text-secondary'
                              : 'bg-white/10 text-gray-300'
                          }`}
                        >
                          <ChevronDown
                            size={17}
                            className={`transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </span>
                      </button>
                      {isOpen && (
                        <div className="border-t border-white/10 px-5 py-3.5 pl-[66px] text-[13.5px] leading-relaxed text-gray-300">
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

        {/* Customer Testimonials */}
        <section className="py-12">
          <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-2xl font-bold text-secondary xl:text-[28px]">
                Customer Testimonials
              </h2>
              <p className="mt-1 text-[13px] text-muted">
                Real shifting, cargo, and group travel experiences across Surat
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {reviews.length > 0 && (
                <div className="flex items-center gap-3 rounded-2xl border border-border-light bg-white px-4 py-2.5 shadow-sm">
                  <span className="text-xl font-bold text-secondary">{avgReviewRating}</span>
                  <div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={13} fill="#FFB900" color="#FFB900" />
                      ))}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-muted">
                      Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                    </div>
                  </div>
                </div>
              )}

              <Link
                to={ROUTES.REVIEWS}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-light bg-white px-4 py-2.5 text-xs font-bold text-secondary shadow-sm transition hover:border-primary hover:bg-primary/10"
              >
                <span>All Reviews</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-3xl border border-border-light bg-white p-8 text-center shadow-sm">
              <p className="text-sm font-semibold text-secondary">No customer reviews yet</p>
              <p className="mt-1 text-xs text-muted">
                Completed a tempo trip in Surat? Share your experience with others.
              </p>
              <div className="mt-4">
                <Button variant="primary" size="sm" onClick={() => navigate(ROUTES.REVIEWS)}>
                  Write a Review
                </Button>
              </div>
            </div>
          ) : (
            <div
              onMouseEnter={() => setIsTestimonialPaused(true)}
              onMouseLeave={() => setIsTestimonialPaused(false)}
            >
              <div className="-mx-2.5 -my-3 overflow-hidden py-3">
                <div
                  className="flex transition-transform duration-500 ease-out"
                  style={{
                    transform: `translateX(-${safeTestimonialIndex * (100 / 3)}%)`,
                  }}
                >
                  {reviews.map((review, idx) => {
                    const initial = (review.reviewerName || 'H').trim().charAt(0).toUpperCase();
                    const vehicleLabel = review.vehicleName || review.ownerName;
                    return (
                      <div key={review.id} className="w-1/3 shrink-0 px-2.5">
                        <article
                          className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-border-light bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary hover:shadow-lg animate-fade-slide-up"
                          style={{ animationDelay: `${Math.min(idx, 2) * 90}ms` }}
                        >
                          <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100" />

                          <div>
                            <div className="mb-4 flex items-center justify-between">
                              <div className="inline-flex items-center gap-2 rounded-full bg-body-bg px-3 py-1">
                                <div className="flex gap-0.5">
                                  {Array.from({ length: review.rating }).map((_, i) => (
                                    <Star key={i} size={13} fill="#FFB900" color="#FFB900" />
                                  ))}
                                </div>
                                <span className="text-[11.5px] font-bold text-secondary">
                                  {Number(review.rating || 5).toFixed(1)}
                                </span>
                              </div>
                              <Quote size={24} className="text-primary/35 transition group-hover:text-primary" />
                            </div>

                            <p className="text-[14px] font-medium leading-relaxed text-secondary">
                              &ldquo;{review.comment}&rdquo;
                            </p>

                            {vehicleLabel && (
                              <button
                                type="button"
                                onClick={() =>
                                  review.vehicleId
                                    ? navigate(`/tempo/${review.vehicleId}`)
                                    : navigate(ROUTES.REVIEWS)
                                }
                                className="mt-4 inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-border-light bg-body-bg px-3 py-1 text-[11.5px] font-semibold text-secondary transition hover:border-primary hover:bg-primary/15"
                              >
                                <Truck size={12} className="shrink-0 text-primary-hover" />
                                <span className="truncate">{vehicleLabel}</span>
                              </button>
                            )}
                          </div>

                          <div className="mt-5 flex items-center justify-between border-t border-border-light pt-4">
                            <div className="flex items-center gap-3">
                              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-secondary shadow-sm">
                                {initial}
                              </span>
                              <div>
                                <div className="text-[13.5px] font-bold text-secondary">
                                  {review.reviewerName}
                                </div>
                                <div className="flex items-center gap-1 text-[11px] font-medium text-muted">
                                  <CheckCircle2 size={11} className="text-primary-hover" />
                                  <span>Verified Customer</span>
                                </div>
                              </div>
                            </div>
                            <span className="text-[11px] font-medium text-muted">
                              {review.dateLabel}
                            </span>
                          </div>
                        </article>
                      </div>
                    );
                  })}
                </div>
              </div>

              {maxTestimonialIndex > 0 && (
                <div className="mt-6 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    aria-label="Previous testimonials"
                    onClick={() =>
                      setTestimonialIndex((prev) =>
                        prev <= 0 ? maxTestimonialIndex : prev - 1
                      )
                    }
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border-light bg-white text-secondary shadow-sm transition hover:border-primary hover:bg-primary active:scale-95"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: maxTestimonialIndex + 1 }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Go to testimonial slide ${idx + 1}`}
                        onClick={() => setTestimonialIndex(idx)}
                        className={`h-2 cursor-pointer rounded-full border-0 p-0 transition-all ${
                          safeTestimonialIndex === idx
                            ? 'w-6 bg-primary'
                            : 'w-2 bg-gray-300 hover:bg-gray-400'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-label="Next testimonials"
                    onClick={() =>
                      setTestimonialIndex((prev) =>
                        prev >= maxTestimonialIndex ? 0 : prev + 1
                      )
                    }
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border-light bg-white text-secondary shadow-sm transition hover:border-primary hover:bg-primary active:scale-95"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Add Your Tempo Partner Showcase */}
        <section className="mb-12 overflow-hidden rounded-3xl border border-border-light bg-white shadow-[0_14px_40px_rgba(17,17,17,0.06)]">
          <div className="grid grid-cols-[1.15fr_0.85fr] items-stretch">
            {/* Left Copy & CTAs */}
            <div className="flex flex-col justify-center bg-gradient-to-br from-[#FFFDF5] via-white to-[#FFF7DA] p-9 xl:p-11">
              <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/20 px-3.5 py-1 text-[11px] font-bold text-secondary">
                <Truck size={13} className="text-primary-hover" /> Zero Commission Partner Network
              </span>
              <h2 className="text-3xl font-bold leading-tight text-secondary xl:text-[34px]">
                Own a Tempo or Traveller in{' '}
                <span className="underline decoration-primary decoration-4 underline-offset-4">
                  Surat
                </span>
                ?
              </h2>
              <p className="mt-3 max-w-[500px] text-[14px] leading-relaxed text-muted">
                Become a part of our growing Tempo Rental Network and receive direct customer calls for shifting, commercial cargo, and group trips.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border-light bg-white px-3 py-1 text-xs font-semibold text-secondary shadow-xs">
                  <CheckCircle2 size={13} className="text-primary-hover" /> 0% Trip Commission
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border-light bg-white px-3 py-1 text-xs font-semibold text-secondary shadow-xs">
                  <CheckCircle2 size={13} className="text-primary-hover" /> Direct Customer Calls
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border-light bg-white px-3 py-1 text-xs font-semibold text-secondary shadow-xs">
                  <CheckCircle2 size={13} className="text-primary-hover" /> Instant Toggle Control
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
                >
                  + Add Your Tempo
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigate(ROUTES.MY_VEHICLES)}
                >
                  Manage My Vehicles
                </Button>
              </div>
            </div>

            {/* Right Visual Fleet Showcase */}
            <div className="relative flex flex-col justify-between overflow-hidden bg-dark-surface p-7 text-white">
              <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-primary/20 blur-3xl" />

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-2 border-primary/60 shadow-lg">
                <img
                  src={VEHICLE_IMAGES.mini}
                  alt="List your Tempo on Happy Traveller"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <span className="absolute left-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-secondary">
                  <ShieldCheck size={13} /> Verified Owner Listing
                </span>
              </div>

              <div className="relative mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-secondary">
                    <PhoneCall size={18} />
                  </span>
                  <div>
                    <div className="text-[13px] font-bold text-white">100% Direct Calls</div>
                    <div className="text-[11.5px] text-gray-400">
                      Pause or activate your tempo anytime
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-primary">Free Listing</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
