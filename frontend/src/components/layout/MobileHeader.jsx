import { useEffect, useState } from 'react';
import { ArrowLeft, Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { LanguageSelector } from '../common/LanguageSelector';
import { LocationSelector } from '../common/LocationSelector';
import { SearchBar } from '../common/SearchBar';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

export function MobileHeader({
  mode = 'title',
  title = '',
  dark = false,
  showBack = true,
  rightAction = null,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { siteSettings, filters, setFilters } = useAppContext();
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

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(ROUTES.HOME);
    }
  };

  if (mode === 'home') {
    return (
      <header className="sticky top-0 z-40 border-b border-border-light bg-white px-[var(--mobile-container-padding)] pb-2.5 pt-2 text-secondary lg:hidden">
        <div className="flex h-[48px] items-center justify-between gap-2.5">
          <Link to={ROUTES.HOME} className="flex min-w-0 items-center gap-2.5">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={brandName}
                className="h-8 max-w-[135px] rounded-md object-contain"
              />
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

  return (
    <header
      className={`sticky top-0 z-40 flex h-[56px] items-center justify-between gap-2 border-b px-[var(--mobile-container-padding)] lg:hidden ${
        dark
          ? 'border-white/10 bg-dark-surface text-white'
          : 'border-border-light bg-white text-secondary'
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {showBack && (
          <button
            type="button"
            onClick={handleBack}
            aria-label={t('common.back')}
            className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition ${
              dark
                ? 'border-white/15 bg-white/5 text-white hover:bg-white/10'
                : 'border-border-light bg-body-bg text-secondary hover:border-primary'
            }`}
          >
            <ArrowLeft size={17} />
          </button>
        )}
        <h1 className="truncate text-[15px] font-bold">
          {title || brandName}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {rightAction || <LocationSelector lightText={dark} />}
        <LanguageSelector compact />
      </div>
    </header>
  );
}
