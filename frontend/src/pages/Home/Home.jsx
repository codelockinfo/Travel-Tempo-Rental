import { useState } from 'react';
import { CheckCircle2, Clock, MapPin, Phone, Search, ShieldCheck, Star, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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
import { FAQ_ITEMS } from '../../constants/mockData';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

export function Home() {
  const navigate = useNavigate();
  const { vehicles, vehiclesLoading, vehicleTypes, dbVehicleTypes, reviews, setFilters, requireMerchantAuth } = useAppContext();
  const [heroSearch, setHeroSearch] = useState('');

  const activeVehicles = vehicles.filter((v) => v.status === 'Active');
  const homeVehicles = activeVehicles.slice(0, 15);

  const handleSearchSubmit = (query) => {
    setFilters((prev) => ({ ...prev, query: query || '' }));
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
        {/* Hero Banner */}
        <section className="rounded-3xl bg-gradient-to-br from-dark-surface to-[#232730] px-7 py-14 text-white">
          <div className="mx-auto grid max-w-[var(--desktop-container-max-width)] grid-cols-[1.1fr_0.9fr] items-center gap-10">
            <div>
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3.5 py-1.5 text-xs font-semibold text-primary">
                <MapPin size={14} /> Surat&apos;s #1 Tempo Rental Network
              </span>
              <h1 className="mb-3.5 text-[46px] font-bold leading-[1.15]">
                Need a Tempo? Find Verified Rentals Near You!
              </h1>
              <p className="mb-6 max-w-[540px] text-[15px] text-gray-300">
                Book Mini Tempos, Tata Ace, 12–17 Ft commercial carriers, and luxury Tempo Travellers directly from local owners with zero brokerage.
              </p>

              <form
                className="flex max-w-[580px] items-center gap-2.5 rounded-full bg-white p-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSearchSubmit(heroSearch);
                }}
              >
                <Search size={18} className="ml-2.5 text-muted" />
                <input
                  type="text"
                  className="flex-1 border-0 px-3.5 text-[13px] text-secondary focus:outline-none"
                  placeholder="Search by area (Adajan, Udhna, Varachha) or vehicle type..."
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                />
                <Button type="submit" variant="primary" size="md">
                  Find Nearby Tempo
                </Button>
              </form>
            </div>

            <div className="aspect-[16/10] overflow-hidden rounded-3xl border-[3px] border-primary shadow-md">
              <img
                src={VEHICLE_IMAGES.traveller}
                alt="Happy Traveller Tempo Fleet"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Popular Vehicle Categories */}
        <section className="py-14">
          <SectionHeading
            title="Popular Vehicle Categories"
            subtitle="Choose the right tempo size for shifting, goods, or group travel"
            actionLabel="Explore All"
            actionTo={ROUTES.SEARCH_FILTER}
          />
          <div className="grid grid-cols-4 gap-4.5">
            {vehicleTypes
              .slice(0, 4)
              .map((category) => {
                const meta = dbVehicleTypes.find(
                  (t) => t.name.toLowerCase() === category.toLowerCase()
                );
                const imageUrl = meta?.image
                  ? meta.image.startsWith('/uploads/')
                    ? `${BACKEND_ORIGIN}${meta.image}`
                    : meta.image
                  : null;
                return (
                  <div
                    key={category}
                    className="cursor-pointer rounded-2xl border border-border-light bg-white p-5.5 shadow-sm transition hover:border-primary"
                    onClick={() => {
                      setFilters((prev) => ({ ...prev, vehicleType: category }));
                      navigate(ROUTES.NEARBY_TEMPOS);
                    }}
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={category}
                        className="mb-3 h-11 w-11 rounded-xl border border-border-light object-cover"
                      />
                    ) : (
                      <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-secondary">
                        <Truck size={22} />
                      </div>
                    )}
                    <h3 className="mb-1.5 text-[15px] font-bold text-secondary">{category}</h3>
                    <p className="line-clamp-2 text-[13px] text-muted">
                      {meta?.description || 'Available across Adajan, Udhna, Varachha & Vesu.'}
                    </p>
                  </div>
                );
              })}
          </div>
        </section>

        {/* Featured Nearby Tempos */}
        <section className="pb-14">
          <SectionHeading
            title="Featured Nearby Tempos"
            subtitle="Direct owner phone numbers with verified ratings"
            actionLabel="View All Tempos"
            actionTo={ROUTES.NEARBY_TEMPOS}
          />
          {vehiclesLoading ? (
            <Loader label="Loading featured tempos..." />
          ) : homeVehicles.length === 0 ? (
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
              <div className="grid grid-cols-3 gap-5">
                {homeVehicles.map((vehicle) => (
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

        {/* How It Works */}
        <section className="rounded-3xl bg-white px-7 py-12">
          <SectionHeading
            title="How Happy Traveller Works"
            subtitle="Book a tempo in 3 simple steps"
          />
          <div className="grid grid-cols-3 gap-5">
            <div className="rounded-2xl border border-border-light bg-white p-5.5 shadow-sm">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-secondary">
                <Search size={20} />
              </div>
              <h3 className="mb-1.5 text-[15px] font-bold text-secondary">1. Search Your Area</h3>
              <p className="text-[13px] text-muted">Filter by Surat area, vehicle size, and customer rating.</p>
            </div>
            <div className="rounded-2xl border border-border-light bg-white p-5.5 shadow-sm">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-secondary">
                <Phone size={20} />
              </div>
              <h3 className="mb-1.5 text-[15px] font-bold text-secondary">2. Call Owner Directly</h3>
              <p className="text-[13px] text-muted">No middlemen. Confirm availability and fare directly.</p>
            </div>
            <div className="rounded-2xl border border-border-light bg-white p-5.5 shadow-sm">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-secondary">
                <CheckCircle2 size={20} />
              </div>
              <h3 className="mb-1.5 text-[15px] font-bold text-secondary">3. Smooth &amp; Safe Ride</h3>
              <p className="text-[13px] text-muted">Track your trip and leave a verified customer review.</p>
            </div>
          </div>
        </section>

        {/* Why Choose Happy Traveller */}
        <section className="py-14">
          <SectionHeading title="Why Choose Happy Traveller" />
          <div className="grid grid-cols-3 gap-5">
            <div className="rounded-2xl border border-border-light bg-white p-5.5 shadow-sm">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-secondary">
                <ShieldCheck size={20} />
              </div>
              <h3 className="mb-1.5 text-[15px] font-bold text-secondary">Verified Local Owners</h3>
              <p className="text-[13px] text-muted">Every listed tempo includes owner phone, address, and vehicle number.</p>
            </div>
            <div className="rounded-2xl border border-border-light bg-white p-5.5 shadow-sm">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-secondary">
                <Clock size={20} />
              </div>
              <h3 className="mb-1.5 text-[15px] font-bold text-secondary">Quick Pickup Nearby</h3>
              <p className="text-[13px] text-muted">Find tempos within 2–6 km of your location in Surat.</p>
            </div>
            <div className="rounded-2xl border border-border-light bg-white p-5.5 shadow-sm">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-secondary">
                <Star size={20} />
              </div>
              <h3 className="mb-1.5 text-[15px] font-bold text-secondary">Transparent Reviews</h3>
              <p className="text-[13px] text-muted">Real ratings and feedback from local Surat customers.</p>
            </div>
          </div>
        </section>

        {/* Add Your Tempo Promo Banner */}
        <section className="flex items-center justify-between gap-6 rounded-3xl bg-primary px-10 py-9 text-secondary">
          <div>
            <h2 className="mb-1.5 text-[26px] font-bold">Own a Tempo or Traveller in Surat?</h2>
            <p className="text-[15px]">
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
        <section className="py-14">
          <SectionHeading
            title="Customer Testimonials"
            actionLabel="All Reviews"
            actionTo={ROUTES.REVIEWS}
          />
          <div className="grid grid-cols-3 gap-5">
            {reviews.slice(0, 3).map((review) => (
              <div key={review.id} className="rounded-2xl border border-border-light bg-white p-3.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[13px] font-bold text-secondary">{review.reviewerName}</span>
                  <span className="text-[11px] text-muted">{review.dateLabel}</span>
                </div>
                <div className="flex gap-0.5">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} size={13} fill="#FFB900" color="#FFB900" />
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-gray-700">{review.comment}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="pb-14">
          <SectionHeading title="Frequently Asked Questions" />
          <div className="mx-auto flex max-w-[820px] flex-col gap-3">
            {FAQ_ITEMS.map((item) => (
              <div key={item.question} className="rounded-xl border border-border-light bg-white px-5 py-4">
                <h3 className="mb-1.5 text-[15px] font-semibold text-secondary">{item.question}</h3>
                <p className="text-[13px] text-muted">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
