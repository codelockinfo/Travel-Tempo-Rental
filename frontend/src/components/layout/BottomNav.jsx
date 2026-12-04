import { Home, MapPin, PlusCircle, Car, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

const NAV_ITEMS = [
  { to: ROUTES.HOME, labelKey: 'navigation.home', icon: Home },
  { to: ROUTES.NEARBY_TEMPOS, labelKey: 'navigation.nearby', icon: MapPin },
  { to: ROUTES.ADD_TEMPO, labelKey: 'common.add', icon: PlusCircle },
  { to: ROUTES.MY_VEHICLES, labelKey: 'navigation.myVehicles', icon: Car },
  { to: ROUTES.SETTINGS, labelKey: 'navigation.settings', icon: Settings },
];

export function BottomNav() {
  const { t } = useTranslation();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-gray-200 bg-white">
      <div className="mx-auto grid max-w-md grid-cols-5">
        {NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#111111]' : 'text-gray-400 hover:text-gray-700'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`h-5 w-5 ${isActive ? 'text-[#FFB900]' : ''}`} />
                <span>{t(labelKey)}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
