import { Home, MapPin, Plus, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { NavigationItem } from './NavigationItem';

export function MobileBottomNavigation() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { requireMerchantAuth } = useAppContext();

  const isAddActive = location.pathname === ROUTES.ADD_TEMPO;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border-light bg-white shadow-[0_-2px_14px_rgba(17,17,17,0.08)] pb-safe-area lg:hidden"
      aria-label="Mobile Bottom Navigation"
    >
      <div className="mx-auto grid h-[70px] max-w-[var(--mobile-container-max-width)] grid-cols-4 items-center">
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
      </div>
    </nav>
  );
}
