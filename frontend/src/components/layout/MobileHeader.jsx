import { ArrowLeft, Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { LanguageSelector } from '../common/LanguageSelector';
import { LocationSelector } from '../common/LocationSelector';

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
  const { merchant, siteSettings } = useAppContext();

  const brandName = siteSettings?.site_name || APP_CONFIG.appName;
  const logoUrl = siteSettings?.site_logo
    ? siteSettings.site_logo.startsWith('/uploads/')
      ? `${BACKEND_ORIGIN}${siteSettings.site_logo}`
      : siteSettings.site_logo
    : '';

  const merchantInitials = merchant?.name
    ? merchant.name
        .split(' ')
        .filter(Boolean)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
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
      <header className="sticky top-0 z-40 flex h-[60px] items-center justify-between gap-2.5 border-b border-border-light bg-white px-[var(--mobile-container-padding)] text-secondary lg:hidden">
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
                  {APP_CONFIG.tagline}
                </div>
              </div>
            </>
          )}
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <LocationSelector lightText={false} />
          <LanguageSelector compact />

          {merchant && (
            <button
              type="button"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-primary text-[11px] font-bold text-secondary"
              onClick={() => navigate(ROUTES.MY_VEHICLES)}
              aria-label={t('navigation.myVehicles')}
            >
              {merchantInitials || 'ME'}
            </button>
          )}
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
