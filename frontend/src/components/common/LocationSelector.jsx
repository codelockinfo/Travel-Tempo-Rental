import { ChevronDown, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppContext } from '../../context/AppContext';
import { localizeDynamicText } from '../../i18n/i18n';

  
export function LocationSelector({
  lightText = true,
  bordered = false,
  compactDark = false,
  iconOnly = false,
}) {
  const { t, i18n } = useTranslation();
  const { selectedCity, setIsLocationPopupOpen } = useAppContext();
  const displayCity = localizeDynamicText(selectedCity, i18n.language);

  if (iconOnly) {
    return (
      <button
        type="button"
        className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[#FFB900] text-secondary shadow-xs transition hover:brightness-95 lg:h-10 lg:w-10"
        onClick={() => setIsLocationPopupOpen(true)}
        aria-label={t('navigation.selectLocation')}
        title={displayCity}
      >
        <MapPin size={18} className="text-secondary" />
      </button>
    );
  }

  const variantClasses = bordered
    ? 'max-w-[72vw] rounded-full border-[1.5px] border-[#FFB900] bg-white px-3.5 py-2 text-[13px] shadow-[0_2px_10px_rgba(245,158,11,0.12)] transition-all duration-200 hover:border-[#FFB900]'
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
      <span className="truncate">{displayCity}</span>
      <ChevronDown size={compactDark ? 12 : 14} className="shrink-0 opacity-80" />
    </button>
  );
}
