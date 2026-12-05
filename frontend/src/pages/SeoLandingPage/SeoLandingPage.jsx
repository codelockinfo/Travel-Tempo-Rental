import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, CarFront, MapPin, ShieldCheck } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { PageContainer } from '../../components/layout/PageContainer';
import { GoogleBusinessCard } from '../../components/vehicle/GoogleBusinessCard';
import { VehicleCard } from '../../components/vehicle/VehicleCard';
import { ROUTES } from '../../constants/routes';
import { normalizeVehicle } from '../../services/vehicleService';

export function SeoLandingPage({ seoResolution }) {
  const navigate = useNavigate();

  const seo = seoResolution?.seo || {};
  const location = seoResolution?.location || {};
  const vehicleType = seoResolution?.vehicleType || null;
  const providers = seoResolution?.providers || [];
  const internalLinks = seoResolution?.internalLinks || {};
  const breadcrumbs = seoResolution?.breadcrumbs || [];

  const vehicles = useMemo(() => {
    const rawList = seoResolution?.vehicles || [];
    return rawList.map((row) => normalizeVehicle(row));
  }, [seoResolution?.vehicles]);

  const googleBusinesses = useMemo(
    () => (Array.isArray(seoResolution?.googleBusinesses) ? seoResolution.googleBusinesses : []),
    [seoResolution?.googleBusinesses]
  );

  const breadcrumbItems = useMemo(
    () =>
      breadcrumbs.map((b, idx) => ({
        label: b.name,
        to: idx < breadcrumbs.length - 1 ? b.url : undefined,
      })),
    [breadcrumbs]
  );

  const locationTitle = [
    location.area?.name,
    location.city?.name,
    location.state?.name,
  ]
    .filter(Boolean)
    .join(', ');

  const subCities = internalLinks.cities || [];
  const subAreas = internalLinks.areas || [];
  const siblingAreas = internalLinks.siblingAreas || [];
  const relatedVehicleTypes = internalLinks.vehicleTypes || [];

  return (
    <PageContainer title={seo.h1 || 'Vehicle Rentals'}>
      <Breadcrumb items={breadcrumbItems} />

      {/* Hero Banner */}
      <section className="mb-6 rounded-2xl bg-[#111111] p-6 sm:p-8 text-white shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#FFB900] mb-3">
          {locationTitle && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">
              <MapPin className="h-3.5 w-3.5" />
              {locationTitle}
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFB900] text-[#111111] px-3 py-1">
            <CarFront className="h-3.5 w-3.5" />
            {vehicles.length} Verified {vehicles.length === 1 ? 'Vehicle' : 'Vehicles'}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-slate-200">
            <ShieldCheck className="h-3.5 w-3.5 text-[#FFB900]" />
            {providers.length} Local {providers.length === 1 ? 'Operator' : 'Operators'}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          {seo.h1}
        </h1>

        {(seo.introCopy || seo.description) && (
          <p className="mt-2.5 max-w-3xl text-sm sm:text-base text-slate-300 leading-relaxed">
            {seo.introCopy || seo.description}
          </p>
        )}
      </section>

      {/* Quick Category Pills in This Location */}
      {relatedVehicleTypes.length > 0 && (
        <section className="mb-5 flex flex-wrap items-center gap-2">
          {relatedVehicleTypes.slice(0, 10).map((vt) => (
            <Link
              key={vt.id || vt.slug}
              to={vt.url}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#111111] hover:border-[#FFB900] hover:bg-amber-50 transition"
            >
              {vt.name} {vt.count > 0 ? `(${vt.count})` : ''}
            </Link>
          ))}
        </section>
      )}

      {/* Vehicle Listings */}
      {vehicles.length === 0 && googleBusinesses.length === 0 ? (
        <div className="mb-8">
          <EmptyState
            title={`No Active ${vehicleType ? vehicleType.name : 'Vehicles'} Listed in ${location.area?.name || location.city?.name || location.state?.name || 'This Location'} Yet`}
            description="Browse nearby cities or explore all verified vehicle categories available on the platform."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}>
                  Explore Nearby Vehicles
                </Button>
                <Button variant="outline" onClick={() => navigate(ROUTES.HOME)}>
                  Back to Home
                </Button>
              </div>
            }
          />
        </div>
      ) : (
        <section className="mb-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#111111]">
                Available {vehicleType ? vehicleType.name : 'Tempo & Rental Vehicles'} in{' '}
                {location.area?.name || location.city?.name || location.state?.name}
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Compare vehicle capacity, operator details, and call owners directly without commission.
              </p>
            </div>
            <Link
              to={ROUTES.NEARBY_TEMPOS}
              className="text-xs font-bold text-[#111111] underline decoration-[#FFB900] underline-offset-4 hover:text-[#D97706]"
            >
              View All Vehicles →
            </Link>
          </div>

          <div className="flex flex-col gap-3 lg:grid lg:grid-cols-3 lg:gap-5">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
            {googleBusinesses.map((biz) => (
              <GoogleBusinessCard key={`google-${biz.id}`} business={biz} />
            ))}
          </div>
        </section>
      )}

      {/* Verified Service Providers */}
      {providers.length > 0 && (
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <h2 className="text-base sm:text-lg font-extrabold text-[#111111] mb-3">
            Verified Rental Operators in{' '}
            {location.area?.name || location.city?.name || location.state?.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {providers.map((provider) => (
              <div
                key={provider.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#111111]">{provider.name}</p>
                  <p className="text-xs text-slate-500">
                    {[provider.area, provider.city].filter(Boolean).join(', ') ||
                      location.city?.name}
                  </p>
                </div>
                <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                  Verified
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Crawl-friendly Internal Location Links */}
      {(subCities.length > 0 ||
        subAreas.length > 0 ||
        siblingAreas.length > 0 ||
        relatedVehicleTypes.length > 0) && (
        <section className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-5">
          {subCities.length > 0 && (
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                Explore Cities in {location.state?.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {subCities.map((c) => (
                  <Link
                    key={c.slug}
                    to={c.url}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] hover:border-[#FFB900] transition"
                  >
                    <Building2 className="h-3.5 w-3.5 text-[#D97706]" />
                    {c.name} {c.count > 0 ? `(${c.count})` : ''}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {subAreas.length > 0 && (
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                Popular Areas in {location.city?.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {subAreas.map((a) => (
                  <Link
                    key={a.slug}
                    to={a.url}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] hover:border-[#FFB900] transition"
                  >
                    {a.name} {a.count > 0 ? `(${a.count})` : ''}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {siblingAreas.length > 0 && (
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                Nearby Areas in {location.city?.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {siblingAreas.map((a) => (
                  <Link
                    key={a.slug}
                    to={a.url}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] hover:border-[#FFB900] transition"
                  >
                    {a.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {relatedVehicleTypes.length > 0 && (
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                Other Rental Vehicle Categories in{' '}
                {location.area?.name || location.city?.name || location.state?.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {relatedVehicleTypes.map((vt) => (
                  <Link
                    key={vt.slug}
                    to={vt.url}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] hover:border-[#FFB900] transition"
                  >
                    {vt.name} Rental
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </PageContainer>
  );
}
