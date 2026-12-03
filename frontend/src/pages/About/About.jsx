import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Compass,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Truck,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { PageContainer } from '../../components/layout/PageContainer';
import { APP_CONFIG } from '../../constants/appConfig';
import { VEHICLE_IMAGES } from '../../constants/images';
import { SURAT_AREAS, VEHICLE_CATEGORIES } from '../../constants/mockData';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { formatPhoneLink } from '../../utils/formatters';

const HIGHLIGHT_CARDS = [
  {
    icon: PhoneCall,
    title: 'Zero Brokerage Calls',
    description: 'Call verified Surat tempo owners directly with no middleman fees.',
    delayClass: '',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Local Fleet',
    description: 'Mini Tempos, Tata Ace, 12–17 Ft carriers & Tempo Travellers nearby.',
    delayClass: '[animation-delay:110ms]',
  },
  {
    icon: Users,
    title: 'Built for Tempo Owners',
    description: 'List your vehicle in minutes and manage status via My Vehicles.',
    delayClass: '[animation-delay:220ms]',
  },
];

const STORY_MILESTONES = [
  {
    step: '01',
    title: 'Local Transport Gap',
    text: 'Finding a nearby tempo in Surat without broker delays was hard.',
  },
  {
    step: '02',
    title: 'Direct Owner Directory',
    text: 'Verified Mini Tempos, Tata Ace & Travellers organized area-wise.',
  },
  {
    step: '03',
    title: '0% Commission Deals',
    text: 'Renters call owners directly and agree on fair local rates.',
  },
];

const USE_CASES = [
  {
    title: 'Home & Office Shifting',
    category: 'Mini Tempo',
    image: VEHICLE_IMAGES.mini,
    description: 'Compact tempos for furniture, shifting & city deliveries.',
  },
  {
    title: 'Textile & Commercial Goods',
    category: '14 Ft',
    image: VEHICLE_IMAGES.pickup,
    description: 'Sturdy carriers for Surat markets & bulk cargo.',
  },
  {
    title: 'Family & Group Tours',
    category: 'Tempo Traveller',
    image: VEHICLE_IMAGES.traveller,
    description: 'Spacious Tempo Travellers for weddings & outstation trips.',
  },
];

const WHY_US_ITEMS = [
  { num: '01', icon: Phone, title: 'Direct Fare Talk', description: 'Set fare & timing straight with the owner.' },
  { num: '02', icon: MapPin, title: 'Area-Wise Search', description: 'Find tempos across key Surat zones.' },
  { num: '03', icon: Star, title: 'Real Reviews', description: 'Genuine ratings from local customers.' },
  { num: '04', icon: Clock, title: '24/7 Control', description: 'Toggle Active / Inactive status anytime.' },
];

const RENTER_POINTS = [
  'Search by Surat area and vehicle size (Mini Tempo to 17 Ft & Traveller).',
  'Compare ratings, capacity & photos before calling.',
  'Tap Call Now for instant direct booking.',
];

const OWNER_POINTS = [
  'Register and upload up to 5 vehicle photos in minutes.',
  'Get direct customer calls with zero trip commission.',
  'Manage availability anytime from My Vehicles.',
];

export function About() {
  const navigate = useNavigate();
  const { setFilters, requireMerchantAuth } = useAppContext();

  const fleetCategories = VEHICLE_CATEGORIES.filter((cat) => cat !== 'All');
  const suratAreas = SURAT_AREAS.filter((area) => area !== 'All Areas');

  const stats = [
    { value: `${fleetCategories.length}+`, label: 'Tempo Categories' },
    { value: `${suratAreas.length}+`, label: 'Surat Zones' },
    { value: '0%', label: 'Brokerage Fee' },
    { value: '1-Tap', label: 'Direct Owner Call' },
  ];

  const handleCategoryClick = (category) => {
    setFilters((prev) => ({
      ...prev,
      query: '',
      vehicleType: category,
      area: 'All Areas',
    }));
    navigate(ROUTES.NEARBY_TEMPOS);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAreaClick = (area) => {
    setFilters((prev) => ({
      ...prev,
      query: '',
      vehicleType: 'All',
      area,
    }));
    navigate(ROUTES.SEARCH_FILTER);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <PageContainer title="About Us">
      <Breadcrumb items={[{ label: 'About Us' }]} />

      {/* Hero Banner */}
      <section className="relative mb-5 overflow-hidden rounded-3xl border-t-4 border-primary bg-gradient-to-br from-dark-surface via-[#1C2029] to-[#2B2412] px-5 py-6 text-white shadow-md lg:px-9 lg:py-9">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div>
            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
              <Sparkles size={13} /> Serving {APP_CONFIG.defaultCity}, Gujarat
            </span>
            <h1 className="text-2xl font-bold leading-snug text-white lg:text-[38px] lg:leading-[1.15]">
              Making Tempo Rentals in <span className="text-primary">{APP_CONFIG.defaultCity}</span> Direct &amp; Simple
            </h1>
            <p className="mt-2.5 max-w-[580px] text-xs leading-relaxed text-gray-300 lg:text-sm">
              {APP_CONFIG.appName} connects people needing a tempo on rent straight to local owners — for shifting, business goods, or group trips, with zero commission.
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                size="md"
                icon={<Search size={15} />}
                onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
              >
                Find Nearby Tempo
              </Button>
              <button
                type="button"
                onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
                className="inline-flex h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-white/25 bg-white/5 px-[18px] text-[13px] font-semibold whitespace-nowrap text-white transition hover:border-primary hover:bg-primary/10 hover:text-primary active:scale-[0.98]"
              >
                <Plus size={15} />
                <span>List Your Tempo</span>
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl border-[3px] border-primary shadow-xl">
              <img
                src={VEHICLE_IMAGES.traveller}
                alt="Happy Traveller Surat Tempo Fleet"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-secondary/90 px-3 py-1 text-[11px] font-medium text-gray-200 backdrop-blur-md lg:absolute lg:-bottom-3 lg:left-4 lg:mt-0">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              <span>Zero Brokerage · Direct Owner Call</span>
            </div>
          </div>
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 md:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 text-center"
            >
              <div className="text-lg font-bold text-primary lg:text-2xl">{stat.value}</div>
              <div className="text-[11px] font-medium text-gray-300">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Animated Highlights */}
      <section className="mb-5 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {HIGHLIGHT_CARDS.map((card) => {
          const IconComponent = card.icon;
          return (
            <div
              key={card.title}
              className={`group relative overflow-hidden rounded-2xl border border-border-light bg-white p-4 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary hover:shadow-lg animate-fade-slide-up ${card.delayClass}`}
            >
              <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100" />
              <div className="mb-2.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-secondary transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-primary">
                <IconComponent size={18} />
              </div>
              <h2 className="text-sm font-bold text-secondary">{card.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">{card.description}</p>
            </div>
          );
        })}
      </section>

      {/* Story + Mission & Vision */}
      <section className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-border-light bg-white p-5 shadow-sm lg:p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-secondary">
            <Truck size={13} className="text-primary-hover" /> Our Story
          </span>
          <h2 className="mt-2 text-base font-bold text-secondary lg:text-lg">
            Why {APP_CONFIG.defaultCity} Needed {APP_CONFIG.appName}
          </h2>

          <div className="mt-4 flex flex-col gap-3">
            {STORY_MILESTONES.map((item, idx) => (
              <div key={item.step} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-secondary">
                    {item.step}
                  </span>
                  {idx < STORY_MILESTONES.length - 1 && (
                    <span className="mt-1 h-full w-0.5 bg-primary/30" />
                  )}
                </div>
                <div className="pb-1">
                  <h3 className="text-[13px] font-bold text-secondary">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-muted">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3.5">
          <div className="flex-1 rounded-3xl bg-dark-surface p-5 text-white shadow-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1 text-[11px] font-semibold text-primary">
              <Target size={13} /> Our Mission
            </span>
            <h2 className="mt-2 text-base font-bold text-white">
              Commission-Free Local Transport
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-gray-300">
              Help renters save money with direct owner calls while drivers keep 100% of their earnings.
            </p>
          </div>

          <div className="flex-1 rounded-3xl border border-primary/35 bg-primary/10 p-5 shadow-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-secondary">
              <Compass size={13} /> Our Vision
            </span>
            <h2 className="mt-2 text-base font-bold text-secondary">
              Empowering Every Tempo Owner
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-gray-700">
              Give every Mini Tempo, pickup, and Traveller owner in Surat a trusted digital presence.
            </p>
          </div>
        </div>
      </section>

      {/* For Renters & For Owners */}
      <section className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-border-light bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2.5">
            <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-secondary">
              <Search size={17} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-secondary lg:text-base">For Customers</h2>
              <p className="text-[11px] text-muted">Fast booking for shifting, cargo &amp; tours</p>
            </div>
          </div>
          <ul className="flex flex-col gap-2">
            {RENTER_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 rounded-xl bg-body-bg px-3 py-2 text-xs text-gray-700"
              >
                <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-primary-hover" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-dark-surface to-[#232730] p-5 text-white shadow-sm">
          <div className="mb-3 flex items-center gap-2.5">
            <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-secondary">
              <Truck size={17} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white lg:text-base">For Tempo Owners</h2>
              <p className="text-[11px] text-gray-400">Direct calls with 0% commission</p>
            </div>
          </div>
          <ul className="flex flex-col gap-2">
            {OWNER_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-200"
              >
                <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-primary" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Visual Use-Case Cards */}
      <section className="mb-5 rounded-3xl border border-border-light bg-white p-5 shadow-sm">
        <div className="mb-3.5 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
          <h2 className="text-base font-bold text-secondary lg:text-lg">
            How {APP_CONFIG.defaultCity} Uses {APP_CONFIG.appName}
          </h2>
          <span className="text-xs text-muted">Click a card to browse nearby vehicles</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {USE_CASES.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => handleCategoryClick(item.category)}
              className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border border-border-light bg-dark-surface text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-xl"
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />

              <div className="absolute inset-x-4 top-3.5 flex items-center justify-between">
                <span className="rounded-full bg-primary px-3 py-0.5 text-[11px] font-bold text-secondary">
                  {item.category}
                </span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition duration-300 group-hover:bg-primary group-hover:text-secondary">
                  <ArrowUpRight size={15} />
                </span>
              </div>

              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <h3 className="text-sm font-bold leading-snug lg:text-base">{item.title}</h3>
                <p className="mt-0.5 text-xs text-gray-200">{item.description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Why Choose Us + Fleet & Areas Compact Grid */}
      <section className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-border-light bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-secondary">Why Choose Us?</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {WHY_US_ITEMS.map((item) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-2xl border border-border-light bg-body-bg p-3.5 transition duration-300 hover:border-primary hover:bg-white hover:shadow-sm"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-secondary transition group-hover:bg-primary">
                      <IconComponent size={15} />
                    </div>
                    <span className="text-[11px] font-bold text-muted/60">{item.num}</span>
                  </div>
                  <h3 className="text-[13px] font-bold text-secondary">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-muted">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border-light bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-sm font-bold text-secondary">Vehicle Categories</h2>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {fleetCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryClick(category)}
                  className="cursor-pointer rounded-full border border-border-light bg-body-bg px-3 py-1 text-[11.5px] font-semibold text-secondary transition hover:border-primary hover:bg-primary"
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-border-light pt-3.5">
            <h2 className="text-sm font-bold text-secondary">
              {APP_CONFIG.defaultCity} Service Areas
            </h2>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {suratAreas.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => handleAreaClick(area)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border-light bg-body-bg px-3 py-1 text-[11.5px] font-semibold text-secondary transition hover:border-primary hover:bg-primary"
                >
                  <MapPin size={11} />
                  <span>{area}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Yellow CTA & Support Banner */}
      <section className="rounded-3xl bg-primary p-5 text-secondary shadow-sm lg:flex lg:items-center lg:justify-between lg:gap-8 lg:px-8 lg:py-7">
        <div>
          <h2 className="text-lg font-bold lg:text-xl">
            Need a Tempo or Want to List Yours?
          </h2>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={14} />
              Surat, Gujarat 395009
            </span>
            <a
              href={formatPhoneLink('+91 98765 43210')}
              className="inline-flex items-center gap-1.5 font-semibold hover:underline"
            >
              <Phone size={14} />
              +91 98765 43210
            </a>
            <a
              href="mailto:support@happytraveller.in"
              className="inline-flex items-center gap-1.5 font-semibold hover:underline"
            >
              <Mail size={14} />
              support@happytraveller.in
            </a>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} />
              6:00 AM – 11:00 PM
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5 lg:mt-0 lg:shrink-0">
          <Button
            variant="secondary"
            size="md"
            onClick={() => navigate(ROUTES.SEARCH_FILTER)}
          >
            Search &amp; Filter
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
          >
            + Add Your Tempo
          </Button>
        </div>
      </section>
    </PageContainer>
  );
}
