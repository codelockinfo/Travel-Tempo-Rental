import { Home, MapPin, Phone, Plus, Settings, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { getMobileNavItemClass, NavigationItem } from './NavigationItem';

export function MobileBottomNavigation() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { merchant, requireMerchantAuth } = useAppContext();

  const isAddActive = location.pathname === ROUTES.ADD_TEMPO;
  const isProfileActive =
    location.pathname === ROUTES.SETTINGS || location.pathname === ROUTES.MY_VEHICLES;
  const merchantInitial = merchant?.name ? merchant.name.trim().charAt(0).toUpperCase() : '';

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-3 z-40 px-3 pb-safe-area lg:hidden"
      aria-label="Mobile Bottom Navigation"
    >
      <div className="pointer-events-auto mx-auto grid max-w-[var(--mobile-container-max-width)] grid-cols-5 items-center gap-1 rounded-[28px] border border-gray-200/90 bg-white/95 p-1.5 shadow-[0_10px_28px_rgba(17,17,17,0.12)] backdrop-blur-md">
        <NavigationItem
          to={ROUTES.HOME}
          end
          label={t('navigation.home')}
          icon={<Home size={20} strokeWidth={2} />}
        />
        <NavigationItem
          to={ROUTES.NEARBY_TEMPOS}
          label={t('navigation.nearby')}
          icon={<MapPin size={20} strokeWidth={2} />}
        />

        <button
          type="button"
          onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
          className="relative flex h-[54px] w-full cursor-pointer flex-col items-center justify-end border-0 bg-transparent pb-[9px] outline-none focus:outline-none focus-visible:outline-none"
          aria-label={t('navigation.addYourTempo')}
        >
          <span
            className={`mb-1 -mt-6 inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full border-4 border-white bg-primary text-secondary shadow-[0_6px_16px_rgba(255,185,0,0.45)] transition active:scale-95 ${
              isAddActive ? 'ring-2 ring-secondary' : ''
            }`}
          >
            <Plus size={22} strokeWidth={2.6} />
          </span>
          <span
            className={`truncate text-[11px] leading-none ${
              isAddActive ? 'font-bold text-secondary' : 'font-semibold text-gray-700'
            }`}
          >
            {t('common.add')}
          </span>
        </button>

        <NavigationItem
          to={ROUTES.CONTACT}
          label={t('navigation.contact', { defaultValue: 'Contact' })}
          icon={<Phone size={20} strokeWidth={2} />}
        />

        {merchant ? (
          <Link
            to={ROUTES.SETTINGS}
            aria-label={t('common.profile')}
            className={getMobileNavItemClass(isProfileActive)}
          >
            <span className="inline-flex h-[21px] w-[21px] items-center justify-center rounded-full bg-primary text-[11px] font-bold text-secondary">
              {merchantInitial || <User size={14} />}
            </span>
            <span className="truncate">{t('common.profile')}</span>
          </Link>
        ) : (
          <NavigationItem
            to={ROUTES.SETTINGS}
            label={t('navigation.settings')}
            icon={<Settings size={20} strokeWidth={2} />}
          />
        )}
      </div>
    </nav>
  );
}
