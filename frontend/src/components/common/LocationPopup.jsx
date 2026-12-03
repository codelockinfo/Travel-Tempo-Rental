import { useEffect, useMemo, useState } from 'react';
import { Loader2, MapPin, Navigation, Search, X } from 'lucide-react';
import { SURAT_AREAS } from '../../constants/mockData';
import { useAppContext } from '../../context/AppContext';

async function reverseGeocode(lat, lon) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lon)}`;
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Unable to resolve address from coordinates');
  const data = await response.json();
  const addr = data.address || {};
  const shortLabel =
    [addr.suburb || addr.neighbourhood || addr.road, addr.city || addr.town || addr.state_district]
      .filter(Boolean)
      .join(', ') || data.display_name;

  return {
    fullAddress: data.display_name || `${lat.toFixed(5)}, ${lon.toFixed(5)}`,
    shortLabel: shortLabel || 'Current Location',
  };
}

export function LocationPopup() {
  const {
    isLocationPopupOpen,
    setIsLocationPopupOpen,
    setSelectedCity,
    currentAddress,
    setCurrentAddress,
  } = useAppContext();

  const [query, setQuery] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const areaSuggestions = useMemo(() => {
    const base = SURAT_AREAS.filter((a) => a !== 'All Areas').map((a) => `${a}, Surat, Gujarat`);
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return base.filter((item) => item.toLowerCase().includes(q));
  }, [query]);

  const detectCurrentLocation = (closeOnSuccess = false) => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser. Please search manually.');
      return;
    }

    setGpsLoading(true);
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const resolved = await reverseGeocode(latitude, longitude);
          setCurrentAddress(resolved.fullAddress);
          if (closeOnSuccess) {
            setSelectedCity(resolved.shortLabel);
            setIsLocationPopupOpen(false);
          }
        } catch {
          const fallback = `${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`;
          setCurrentAddress(fallback);
          if (closeOnSuccess) {
            setSelectedCity(fallback);
            setIsLocationPopupOpen(false);
          }
        } finally {
          setGpsLoading(false);
        }
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError('Location permission denied. Please enable GPS or search your area manually.');
        } else {
          setGpsError('Unable to detect location. Please search your area manually.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    if (!isLocationPopupOpen) return;
    if (!currentAddress && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((status) => {
          if (status.state === 'granted') detectCurrentLocation(false);
        })
        .catch(() => {});
    }
  }, [isLocationPopupOpen]);

  if (!isLocationPopupOpen) return null;

  const handleSelectManual = (addressText) => {
    if (!addressText.trim()) return;
    setSelectedCity(addressText.trim());
    setIsLocationPopupOpen(false);
    setQuery('');
  };

  const handleUseDetectedAddress = () => {
    if (!currentAddress) return;
    const parts = currentAddress.split(',').map((s) => s.trim()).filter(Boolean);
    const short = parts.length >= 2 ? `${parts[0]}, ${parts[1]}` : currentAddress;
    setSelectedCity(short);
    setIsLocationPopupOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-[var(--mobile-container-padding)]"
      onClick={() => setIsLocationPopupOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="select-location-title"
    >
      <div
        className="max-h-[85vh] w-full max-w-[400px] overflow-y-auto rounded-[20px] bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Popup Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin size={20} className="text-blue-600" />
            <h2 id="select-location-title" className="text-[17px] font-bold text-secondary">
              Select Location
            </h2>
          </div>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-1 text-gray-500 hover:text-secondary"
            aria-label="Close location popup"
            onClick={() => setIsLocationPopupOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Input */}
        <form
          className="mb-3 flex items-center gap-2.5 rounded-xl border-[1.5px] border-blue-500 bg-white px-3.5 py-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) handleSelectManual(query);
          }}
        >
          <Search size={18} className="shrink-0 text-gray-400" />
          <input
            type="text"
            className="w-full flex-1 border-0 bg-transparent text-[13px] text-secondary placeholder:text-gray-400 focus:outline-none"
            placeholder="Search your area, city, street..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </form>

        {/* Manual Search Suggestions */}
        {query.trim() && (
          <div className="mb-3 flex flex-col overflow-hidden rounded-xl border border-border-light">
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-2 border-0 border-b border-border-light bg-white px-3 py-2.5 text-left text-xs text-secondary hover:bg-gray-50"
              onClick={() => handleSelectManual(query)}
            >
              <MapPin size={15} className="shrink-0 text-blue-600" />
              <span>Use &ldquo;{query.trim()}&rdquo;</span>
            </button>
            {areaSuggestions.map((area) => (
              <button
                key={area}
                type="button"
                className="flex w-full cursor-pointer items-center gap-2 border-0 border-b border-border-light bg-white px-3 py-2.5 text-left text-xs text-secondary last:border-b-0 hover:bg-gray-50"
                onClick={() => handleSelectManual(area)}
              >
                <MapPin size={15} className="shrink-0 text-gray-500" />
                <span>{area}</span>
              </button>
            ))}
          </div>
        )}

        {/* Current Address Card */}
        <div
          className={`mb-3.5 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-slate-50 px-3.5 py-3 ${
            currentAddress ? 'cursor-pointer hover:bg-blue-50/40' : ''
          }`}
          onClick={currentAddress ? handleUseDetectedAddress : undefined}
          role={currentAddress ? 'button' : undefined}
          tabIndex={currentAddress ? 0 : undefined}
        >
          <MapPin size={18} className="mt-0.5 shrink-0 text-blue-600" />
          <div className="min-w-0 flex-1">
            <div className="mb-1 text-[11px] font-bold tracking-wide text-secondary">
              CURRENT ADDRESS
            </div>
            {gpsLoading ? (
              <div className="text-[12.5px] leading-snug text-gray-700">
                Detecting your current address...
              </div>
            ) : gpsError ? (
              <div className="text-xs leading-snug text-red-600">{gpsError}</div>
            ) : currentAddress ? (
              <div className="text-[12.5px] leading-snug text-gray-700">{currentAddress}</div>
            ) : (
              <div className="text-xs leading-snug text-muted">
                Tap &ldquo;Use current location (GPS)&rdquo; below to detect your address or search manually above.
              </div>
            )}
          </div>
        </div>

        {/* Use Current Location (GPS) Button */}
        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-[13px] font-semibold text-blue-600 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-65"
          onClick={() => detectCurrentLocation(true)}
          disabled={gpsLoading}
        >
          {gpsLoading ? (
            <Loader2 size={17} className="animate-spin text-blue-600" />
          ) : (
            <Navigation size={17} className="text-blue-600" />
          )}
          <span>Use current location (GPS)</span>
        </button>
      </div>
    </div>
  );
}
