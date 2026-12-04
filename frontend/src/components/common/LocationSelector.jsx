import { ChevronDown, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppContext } from '../../context/AppContext';

  
export function LocationSelector({ lightText = true, bordered = false, compactDark = false }) {
  const { t } = useTranslation();
  const { selectedCity, setIsLocationPopupOpen } = useAppContext();

  const variantClasses = bordered
    ? 'max-w-[72vw] rounded-full border-[1.5px] border-primary/80 bg-white px-3.5 py-2 text-[13px] shadow-[0_2px_10px_rgba(245,158,11,0.12)] transition-all duration-200 hover:border-primary'
    : compactDark
      ? 'max-w-[145px] rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1.5 text-[11.5px] transition hover:border-primary/60'
      : 'max-w-[72vw] border-0 bg-transparent py-1 text-[13px]';

  return (
    <button
      type="button"
      className={`inline-flex cursor-pointer items-center gap-1.5 font-semibold ${variantClasses} ${
        lightText || compactDark ? 'text-white' : 'text-secondary'
      }`}
      onClick={() => setIsLocationPopupOpen(true)}
      aria-label={t('navigation.selectLocation')}
    >
      <MapPin size={compactDark ? 13 : 16} className="shrink-0 text-primary" />
      <span className="truncate">{selectedCity}</span>
      <ChevronDown size={compactDark ? 12 : 14} className="shrink-0 opacity-80" />
    </button>
  );
}
