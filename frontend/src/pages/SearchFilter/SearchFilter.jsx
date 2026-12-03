import { useMemo, useState } from 'react';
import { MapPin, Star } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Input } from '../../components/common/Input';
import { Loader } from '../../components/common/Loader';
import { SearchBar } from '../../components/common/SearchBar';
import { SectionHeading } from '../../components/common/SectionHeading';
import { Select } from '../../components/common/Select';
import { PageContainer } from '../../components/layout/PageContainer';
import { GoogleBusinessCard } from '../../components/vehicle/GoogleBusinessCard';
import { VehicleCard } from '../../components/vehicle/VehicleCard';
import { VehicleCategoryCard } from '../../components/vehicle/VehicleCategoryCard';
import { VEHICLE_CATEGORIES } from '../../constants/mockData';
import { useAppContext } from '../../context/AppContext';
import { searchTemposByLocation } from '../../services/tempoSearchService';
import { normalizeVehicle } from '../../services/vehicleService';

const RATING_OPTIONS = [
  { label: 'All', value: 0 },
  { label: '4+', value: 4 },
  { label: '4.5+', value: 4.5 },
  { label: '5', value: 5 },
];

const RADIUS_OPTIONS = [
  { label: '5 km', value: 5 },
  { label: '10 km', value: 10 },
  { label: '15 km', value: 15 },
  { label: '25 km', value: 25 },
  { label: '50 km', value: 50 },
];

export function SearchFilter() {
  const {
    selectedLocation,
    selectedCity,
    setIsLocationPopupOpen,
    merchant,
    vehicles,
    googleBusinesses,
    googleStatus,
    filters,
    setFilters,
    resetFilters,
    setRadiusKm,
  } = useAppContext();

  const [draft, setDraft] = useState({
    query: filters.query || '',
    vehicleType: filters.vehicleType || 'All',
    area: selectedLocation.area || '',
    minRating: filters.minRating || 0,
    radius: filters.radius || 15,
  });

  const [searching, setSearching] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [filteredDb, setFilteredDb] = useState([]);
  const [filteredGoogle, setFilteredGoogle] = useState([]);
  const [filteredGoogleStatus, setFilteredGoogleStatus] = useState(googleStatus);

  const dbVehicleCategories = useMemo(() => {
    const base = VEHICLE_CATEGORIES.filter((c) => c !== 'All');
    const names = vehicles
      .filter((v) => v.status === 'Active')
      .map((v) => v.vehicleName)
      .filter(Boolean);
    return ['All', ...Array.from(new Set([...base, ...names]))];
  }, [vehicles]);

  const activeDbResults = hasApplied ? filteredDb : vehicles;
  const activeGoogleResults = hasApplied ? filteredGoogle : googleBusinesses;
  const activeGoogleStatus = hasApplied ? filteredGoogleStatus : googleStatus;

  const handleApply = async () => {
    setSearching(true);
    setHasApplied(true);
    setFilters(draft);
    setRadiusKm(Number(draft.radius) || 15);
    try {
      const res = await searchTemposByLocation({
        city: selectedLocation.city || '',
        area: draft.area.trim() || selectedLocation.area || '',
        lat: selectedLocation.latitude,
        lng: selectedLocation.longitude,
        radius: Number(draft.radius) || 15,
        vehicleType: draft.vehicleType,
        minRating: Number(draft.minRating) || 0,
        query: draft.query.trim(),
      });
      const data = res?.data || {};
      setFilteredDb(
        (data.happyTravellerVehicles || []).map((r) => normalizeVehicle(r, merchant?.id))
      );
      setFilteredGoogle(data.googleBusinesses || []);
      setFilteredGoogleStatus(
        data.googleStatus || { usedFallback: false, configured: true, error: null }
      );
    } finally {
      setSearching(false);
    }
  };

  const handleReset = () => {
    const clean = {
      query: '',
      vehicleType: 'All',
      area: selectedLocation.area || '',
      minRating: 0,
      radius: 15,
    };
    setDraft(clean);
    setHasApplied(false);
    setRadiusKm(15);
    resetFilters();
  };

  const locationTitle = selectedLocation.city || selectedCity;

  return (
    <PageContainer title="Search & Filter">
      <Breadcrumb items={[{ label: 'Search & Filter' }]} />

      <SectionHeading
        title={`Tempo Rentals in ${locationTitle}`}
        subtitle="Find trusted tempo rental services near your selected location."
      />

      <div className="mb-4 rounded-2xl border border-border-light bg-white p-4">
        <div className="mb-3 flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-secondary">
            <MapPin size={14} className="text-primary" />
            Selected: <strong>{selectedCity}</strong>
          </span>
          <button
            type="button"
            onClick={() => setIsLocationPopupOpen(true)}
            className="cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-blue-600 underline"
          >
            Change
          </button>
        </div>

        <div className="mb-4">
          <SearchBar
            value={draft.query}
            onChange={(val) => setDraft((prev) => ({ ...prev, query: val }))}
            placeholder="Search area, owner, or tempo name..."
            onSubmit={handleApply}
          />
        </div>

        <div className="mb-3.5 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-secondary">Vehicle Type</span>
          <div className="flex flex-wrap items-center gap-2">
            {dbVehicleCategories.map((type) => (
              <VehicleCategoryCard
                key={type}
                label={type}
                active={draft.vehicleType === type}
                onClick={() => setDraft((prev) => ({ ...prev, vehicleType: type }))}
              />
            ))}
          </div>
        </div>

        <Input
          id="filterArea"
          label="Area / Locality"
          placeholder="e.g. Adajan, Maninagar, Satellite"
          icon={<MapPin size={15} />}
          value={draft.area}
          onChange={(e) => setDraft((prev) => ({ ...prev, area: e.target.value }))}
        />

        <Select
          id="filterRadius"
          label="Distance Radius"
          value={draft.radius}
          options={RADIUS_OPTIONS}
          onChange={(e) => setDraft((prev) => ({ ...prev, radius: Number(e.target.value) }))}
        />

        <div className="mb-3.5 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-secondary">Rating</span>
          <div className="flex flex-wrap items-center gap-2">
            {RATING_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  draft.minRating === opt.value
                    ? 'border-primary bg-primary text-secondary'
                    : 'border-border-light bg-white text-gray-700'
                }`}
                onClick={() => setDraft((prev) => ({ ...prev, minRating: opt.value }))}
              >
                <Star size={12} fill="#FFB900" color="#FFB900" />
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3.5 flex flex-col gap-2">
          <Button variant="primary" size="lg" fullWidth loading={searching} onClick={handleApply}>
            Apply Filter
          </Button>
          <Button variant="outline" size="md" fullWidth onClick={handleReset}>
            Reset
          </Button>
        </div>
      </div>

      {searching ? (
        <Loader label={`Searching tempos in ${locationTitle}...`} />
      ) : activeDbResults.length === 0 && activeGoogleResults.length === 0 ? (
        <EmptyState
          title="No tempo rentals found in this area."
          description={
            activeGoogleStatus?.error
              ? activeGoogleStatus.error
              : 'Try expanding the distance radius, resetting filters, or selecting another city.'
          }
          action={
            <Button variant="primary" size="sm" onClick={handleReset}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {activeDbResults.length > 0 && (
            <section>
              <div className="mb-2.5 text-[13px] font-bold text-secondary">
                Happy Traveller Vehicles ({activeDbResults.length})
              </div>
              <div className="flex flex-col gap-3 md:grid md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {activeDbResults.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            </section>
          )}

          {activeGoogleResults.length > 0 && (
            <section>
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[13px] font-bold text-secondary">
                  Other Nearby Rental Businesses ({activeGoogleResults.length})
                </span>
                <span className="text-[11px] text-muted">Source: Google Places</span>
              </div>
              <div className="flex flex-col gap-3 md:grid md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {activeGoogleResults.map((biz) => (
                  <GoogleBusinessCard key={biz.id} business={biz} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </PageContainer>
  );
}
