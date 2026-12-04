import { useEffect, useRef, useState } from 'react';
import { Car, Home, KeyRound, LogOut, MapPin, Plus, Settings, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { localizeDynamicText } from '../../i18n/i18n';
import { ChangePasswordModal } from '../common/ChangePasswordModal';
import { NavigationItem } from './NavigationItem';

export function MobileBottomNavigation() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { merchant, logoutMerchant, requireMerchantAuth } = useAppContext();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const profileMenuRef = useRef(null);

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

  const isAddActive = location.pathname === ROUTES.ADD_TEMPO;
  const merchantInitial = merchant?.name ? merchant.name.trim().charAt(0).toUpperCase() : '';

  return (
    <>
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-border-light bg-white shadow-[0_-2px_14px_rgba(17,17,17,0.08)] pb-safe-area lg:hidden"
        aria-label="Mobile Bottom Navigation"
      >
        <div
          className={`mx-auto grid h-[70px] max-w-[var(--mobile-container-max-width)] items-center ${
            merchant ? 'grid-cols-5' : 'grid-cols-4'
          }`}
        >
          <NavigationItem to={ROUTES.HOME} end label={t('navigation.home')} icon={<Home size={20} />} />
          <NavigationItem to={ROUTES.NEARBY_TEMPOS} label={t('navigation.nearby')} icon={<MapPin size={20} />} />

          <button
            type="button"
            onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
            className="flex cursor-pointer flex-col items-center justify-center border-0 bg-transparent p-0"
            aria-label={t('navigation.addYourTempo')}
          >
            <span
              className={`-mt-[22px] inline-flex h-[50px] w-[50px] items-center justify-center rounded-full border-4 border-white bg-primary text-secondary shadow-[0_6px_14px_rgba(255,185,0,0.45)] transition active:scale-95 ${
                isAddActive ? 'ring-2 ring-secondary' : ''
              }`}
            >
              <Plus size={24} strokeWidth={2.6} />
            </span>
            <span className="mt-0.5 text-[10px] font-semibold text-secondary">{t('common.add')}</span>
          </button>

          <NavigationItem to={ROUTES.SETTINGS} label={t('navigation.settings')} icon={<Settings size={20} />} />

          {merchant && (
            <div className="relative flex justify-center" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                aria-label={t('navigation.profileMenu')}
                className={`flex min-w-[54px] cursor-pointer flex-col items-center justify-center gap-0.5 border-0 bg-transparent py-1 text-[10.5px] font-medium leading-none transition-colors ${
                  profileMenuOpen || location.pathname === ROUTES.MY_VEHICLES
                    ? 'font-bold text-secondary'
                    : 'text-muted'
                }`}
              >
                <span className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-full bg-primary text-[11px] font-bold text-secondary">
                  {merchantInitial || <User size={14} />}
                </span>
                <span>{t('common.profile')}</span>
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute bottom-[68px] right-2 z-50 w-56 overflow-hidden rounded-2xl border border-border-light bg-white py-1.5 shadow-xl"
                >
                  <div className="border-b border-border-light px-4 py-2.5">
                    <div className="truncate text-sm font-bold text-secondary">
                      {localizeDynamicText(merchant.name, i18n.language) || t('common.profile')}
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
                      navigate(ROUTES.MY_VEHICLES);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 border-0 bg-transparent px-4 py-2.5 text-left text-[13px] font-medium text-secondary transition hover:bg-amber-50"
                  >
                    <Car size={15} className="text-primary" />
                    <span>{t('navigation.myVehicles')}</span>
                  </button>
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
        </div>
      </nav>

      <ChangePasswordModal
        isOpen={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />
    </>
  );
}
