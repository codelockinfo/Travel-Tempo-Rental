import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { Button } from '../common/Button';
import { LocationSelector } from '../common/LocationSelector';
import { SearchBar } from '../common/SearchBar';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

export function DesktopNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { siteSettings, requireMerchantAuth, filters, setFilters } = useAppContext();
  const [headerQuery, setHeaderQuery] = useState(filters.query || '');

  useEffect(() => {
    setHeaderQuery(filters.query || '');
  }, [filters.query]);

  const brandName = siteSettings?.site_name || APP_CONFIG.appName;
  const logoUrl = siteSettings?.site_logo
    ? siteSettings.site_logo.startsWith('/uploads/')
      ? `${BACKEND_ORIGIN}${siteSettings.site_logo}`
      : siteSettings.site_logo
    : '';

  const scrollToHomeVehicles = () => {
    const el = document.getElementById('home-vehicles-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHeaderSearchChange = (value) => {
    setHeaderQuery(value);
    setFilters((prev) => ({ ...prev, query: value }));
    if (value.trim() && location.pathname !== ROUTES.HOME && location.pathname !== ROUTES.NEARBY_TEMPOS) {
      navigate(ROUTES.HOME);
    }
  };

  const handleHeaderSearch = (value) => {
    const q = (value ?? headerQuery).trim();
    setFilters((prev) => ({ ...prev, query: q }));
    if (location.pathname === ROUTES.HOME) {
      scrollToHomeVehicles();
    } else if (location.pathname !== ROUTES.NEARBY_TEMPOS) {
      navigate(ROUTES.HOME);
    }
  };

  return (
    <header className="sticky top-0 z-40 hidden border-b border-border-light bg-white lg:block">
      <div className="mx-auto flex h-[74px] max-w-[var(--desktop-container-max-width)] items-center justify-between gap-6 px-6">
        <NavLink to={ROUTES.HOME} className="flex shrink-0 items-center gap-2.5">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={brandName}
              className="h-10 max-w-[160px] rounded-lg object-contain"
            />
          ) : (
            <>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-secondary">
                <Truck size={20} />
              </div>
              <div>
                <div className="text-base font-bold leading-tight text-secondary">
                  {brandName}
                </div>
                <div className="text-[11px] text-muted">{APP_CONFIG.tagline}</div>
              </div>
            </>
          )}
        </NavLink>

        <div className="flex min-w-0 flex-1 justify-center">
          <div className="w-full max-w-[560px]">
            <SearchBar
              value={headerQuery}
              onChange={handleHeaderSearchChange}
              onSubmit={handleHeaderSearch}
              submitLabel="Search"
              placeholder="Search tempo, area, or owner..."
              borderClassName="border-[1.5px] border-primary/80"
              className="shadow-[0_2px_10px_rgba(245,158,11,0.12)] transition-all duration-200 hover:border-primary focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25 focus-within:shadow-[0_4px_14px_rgba(245,158,11,0.2)]"
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <LocationSelector lightText={false} bordered />
          <Button
            variant="primary"
            size="md"
            onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
          >
            + Add Your Tempo
          </Button>
        </div>
      </div>
    </header>
  );
}
