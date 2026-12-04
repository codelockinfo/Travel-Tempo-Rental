import { ChevronDown, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppContext } from '../../context/AppContext';

export function LocationSelector({ lightText = true, bordered = false }) {
  const { t } = useTranslation();
  const { selectedCity, setIsLocationPopupOpen } = useAppContext();

  return (
    <button
      type="button"
      className={`inline-flex max-w-[72vw] cursor-pointer items-center gap-1.5 text-[13px] font-semibold ${
        bordered
          ? 'rounded-full border-[1.5px] border-primary/80 bg-white px-3.5 py-2 shadow-[0_2px_10px_rgba(245,158,11,0.12)] transition-all duration-200 hover:border-primary'
          : 'border-0 bg-transparent py-1'
      } ${lightText ? 'text-white' : 'text-secondary'}`}
      onClick={() => setIsLocationPopupOpen(true)}
      aria-label={t('navigation.selectLocation')}
    >
      <MapPin size={16} className="shrink-0 text-primary" />
      <span className="truncate">{selectedCity}</span>
      <ChevronDown size={14} className="shrink-0" />
    </button>
  );
}
