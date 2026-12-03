import { ChevronDown, MapPin } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export function LocationSelector({ lightText = true }) {
  const { selectedCity, setIsLocationPopupOpen } = useAppContext();

  return (
    <button
      type="button"
      className={`inline-flex max-w-[72vw] cursor-pointer items-center gap-1.5 border-0 bg-transparent py-1 text-[13px] font-semibold ${
        lightText ? 'text-white' : 'text-secondary'
      }`}
      onClick={() => setIsLocationPopupOpen(true)}
      aria-label="Select Location"
    >
      <MapPin size={16} className="shrink-0 text-primary" />
      <span className="truncate">{selectedCity}</span>
      <ChevronDown size={14} className="shrink-0" />
    </button>
  );
}
