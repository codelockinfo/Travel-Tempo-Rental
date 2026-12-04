import { useEffect, useState } from 'react';
import { Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { LanguageSelector } from '../common/LanguageSelector';
import { LocationSelector } from '../common/LocationSelector';
import { SearchBar } from '../common/SearchBar';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

export function MobileHeader() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { siteSettings, siteSettingsLoaded, filters, setFilters } = useAppContext();
  const [headerQuery, setHeaderQuery] = useState(filters?.query || '');

  useEffect(() => {
    setHeaderQuery(filters?.query || '');
  }, [filters?.query]);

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

  const brandName = siteSettings?.site_name || APP_CONFIG.appName;
  const logoUrl = siteSettings?.site_logo
    ? siteSettings.site_logo.startsWith('/uploads/')
      ? `${BACKEND_ORIGIN}${siteSettings.site_logo}`
      : siteSettings.site_logo
    : '';

  return (
    <header className="sticky top-0 z-40 border-b border-border-light bg-white px-[var(--mobile-container-padding)] pb-2.5 pt-2 text-secondary lg:hidden">
      <div className="flex h-[48px] items-center justify-between gap-2.5">
        <Link to={ROUTES.HOME} className="flex min-w-0 items-center gap-2.5">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={brandName}
              className="h-8 max-w-[205px] rounded-md object-contain"
            />
          ) : !siteSettingsLoaded ? (
            <div className="h-8 w-28 animate-pulse rounded-md bg-gray-200" />
          ) : (
            <>
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-secondary shadow-xs">
                <Truck size={18} />
              </span>
              <div className="min-w-0">
                <div className="truncate text-[14px] font-bold leading-tight text-secondary">
                  {brandName}
                </div>
                <div className="truncate text-[10px] leading-tight text-gray-500">
                  {t('common.tagline')}
                </div>
              </div>
            </>
          )}
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <LocationSelector iconOnly lightText={false} />
          <LanguageSelector compact />
        </div>
      </div>

      <div className="mt-1.5">
        <SearchBar
          value={headerQuery}
          onChange={handleHeaderSearchChange}
          onSubmit={handleHeaderSearch}
          placeholder={t('navigation.searchPlaceholder')}
          borderClassName="border-[1.5px] border-[#FFB900]"
          className="shadow-none"
        />
      </div>
    </header>
  );
}
