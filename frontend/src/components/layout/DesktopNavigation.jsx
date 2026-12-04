import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, KeyRound, LogOut, Truck, User } from 'lucide-react';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { Button } from '../common/Button';
import { ChangePasswordModal } from '../common/ChangePasswordModal';
import { LanguageSelector } from '../common/LanguageSelector';
import { LocationSelector } from '../common/LocationSelector';
import { SearchBar } from '../common/SearchBar';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

export function DesktopNavigation() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { siteSettings, merchant, logoutMerchant, requireMerchantAuth, filters, setFilters } =
    useAppContext();
  const [headerQuery, setHeaderQuery] = useState(filters.query || '');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    setHeaderQuery(filters.query || '');
  }, [filters.query]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [profileMenuOpen]);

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
                  {siteSettings?.site_name ? brandName : t('common.appName')}
                </div>
                <div className="text-[11px] text-muted">{t('common.tagline')}</div>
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
              submitLabel={t('common.search')}
              placeholder={t('navigation.searchPlaceholder')}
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
            {t('navigation.addYourTempo')}
          </Button>
          {merchant && (
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                aria-label={t('navigation.profileMenu')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-primary/80 bg-white px-3 py-1.5 text-[13px] font-semibold text-secondary shadow-[0_2px_10px_rgba(245,158,11,0.12)] transition-all duration-200 hover:border-primary"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-secondary">
                  {merchant.name ? merchant.name.charAt(0).toUpperCase() : <User size={14} />}
                </span>
                <span className="max-w-[90px] truncate">{merchant.name || 'Profile'}</span>
                <ChevronDown
                  size={14}
                  className={`shrink-0 transition-transform ${profileMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-border-light bg-white py-1.5 shadow-xl"
                >
                  <div className="border-b border-border-light px-4 py-2.5">
                    <div className="truncate text-sm font-bold text-secondary">
                      {merchant.name || 'Merchant'}
                    </div>
                    <div className="truncate text-xs text-muted">
                      {merchant.email || merchant.mobile_number}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setChangePasswordOpen(true);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 border-0 bg-transparent px-4 py-2.5 text-left text-[13px] font-medium text-secondary transition hover:bg-amber-50"
                  >
                    <KeyRound size={15} className="text-primary" />
                    <span>{t('navigation.changePassword')}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      logoutMerchant();
                      navigate(ROUTES.HOME);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 border-0 bg-transparent px-4 py-2.5 text-left text-[13px] font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={15} />
                    <span>{t('navigation.logout')}</span>
                  </button>
                </div>
              )}
            </div>
          )}
          <LanguageSelector />
        </div>
      </div>
      <ChangePasswordModal
        isOpen={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />
    </header>
  );
}
