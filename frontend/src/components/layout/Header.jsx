import { MapPin, Truck } from 'lucide-react';
import { APP_CONFIG } from '../../constants/appConfig';
import { useAppContext } from '../../context/AppContext';

export function Header() {
  const { selectedCity } = useAppContext();

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white px-4 py-3">
      <div className="mx-auto flex max-w-md items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFB900] text-[#111111]">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight text-[#111111]">
              {APP_CONFIG.appName}
            </h1>
            <p className="text-[11px] text-gray-500">{APP_CONFIG.tagline}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-[#F5F5F5] px-3 py-1 text-xs font-medium text-[#111111]">
          <MapPin className="h-3.5 w-3.5 text-[#FFB900]" />
          <span>{selectedCity}</span>
        </div>
      </div>
    </header>
  );
}
