import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { LanguageSelector } from '../common/LanguageSelector';
import { LocationSelector } from '../common/LocationSelector';

export function MobileHeader() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { merchant } = useAppContext();

  return (
    <header className="sticky top-0 z-40 flex h-[58px] items-center justify-between bg-dark-surface px-[var(--mobile-container-padding)] text-white lg:hidden">
      <LocationSelector lightText />

      <div className="flex items-center gap-2">
        <LanguageSelector compact />
        {merchant && (
          <button
            type="button"
            className="inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full border-0 bg-primary text-xs font-bold text-secondary"
            onClick={() => navigate(ROUTES.MY_VEHICLES)}
            aria-label={t('navigation.myVehicles')}
          >
            {merchant.name
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </button>
        )}
      </div>
    </header>
  );
}
