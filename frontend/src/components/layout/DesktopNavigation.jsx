import { NavLink, useNavigate } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { Button } from '../common/Button';
import { LocationSelector } from '../common/LocationSelector';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

export function DesktopNavigation() {
  const navigate = useNavigate();
  const { siteSettings, requireMerchantAuth } = useAppContext();

  const brandName = siteSettings?.site_name || APP_CONFIG.appName;
  const logoUrl = siteSettings?.site_logo
    ? siteSettings.site_logo.startsWith('/uploads/')
      ? `${BACKEND_ORIGIN}${siteSettings.site_logo}`
      : siteSettings.site_logo
    : '';

  const navLinks = [
    { to: ROUTES.HOME, label: 'Home' },
    { to: ROUTES.NEARBY_TEMPOS, label: 'Nearby Tempos' },
    { to: ROUTES.SEARCH_FILTER, label: 'Search & Filter' },
    { to: ROUTES.MY_VEHICLES, label: 'My Vehicles' },
    { to: ROUTES.REVIEWS, label: 'Reviews' },
    { to: ROUTES.SETTINGS, label: 'Settings' },
  ];

  return (
    <header className="sticky top-0 z-40 hidden border-b border-border-light bg-white lg:block">
      <div className="mx-auto flex h-[74px] max-w-[var(--desktop-container-max-width)] items-center justify-between gap-6 px-6">
        <NavLink to={ROUTES.HOME} className="flex items-center gap-2.5">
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

        <nav className="flex items-center gap-6" aria-label="Primary Navigation">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === ROUTES.HOME}
              className={({ isActive }) =>
                `text-[13px] transition-colors ${
                  isActive
                    ? 'border-b-2 border-primary pb-1 font-semibold text-secondary'
                    : 'font-medium text-gray-700 hover:text-secondary'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LocationSelector lightText={false} />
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
