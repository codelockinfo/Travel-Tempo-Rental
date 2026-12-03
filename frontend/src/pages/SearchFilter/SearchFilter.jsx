import { useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { SearchBar } from '../../components/common/SearchBar';
import { Select } from '../../components/common/Select';
import { PageContainer } from '../../components/layout/PageContainer';
import { VehicleCard } from '../../components/vehicle/VehicleCard';
import { VehicleCategoryCard } from '../../components/vehicle/VehicleCategoryCard';
import { SURAT_AREAS } from '../../constants/mockData';
import { useAppContext } from '../../context/AppContext';

const RATING_OPTIONS = [
  { label: 'All', value: 0 },
  { label: '4.5+', value: 4.5 },
  { label: '5', value: 5 },
];

export function SearchFilter() {
  const { vehicles, vehicleTypes, filters, setFilters, resetFilters } = useAppContext();
  const categoryOptions = ['All', ...vehicleTypes];
  const [draft, setDraft] = useState(filters);
  const [applied, setApplied] = useState(filters);

  const dbVehicleCategories = useMemo(() => {
    const names = vehicles
      .filter((v) => v.status === 'Active')
      .map((v) => v.vehicleName)
      .filter(Boolean);
    return ['All', ...Array.from(new Set(names))];
  }, [vehicles]);

  const results = useMemo(() => {
    return vehicles.filter((v) => {
      if (v.status !== 'Active') return false;
      if (applied.vehicleType !== 'All' && v.vehicleName !== applied.vehicleType) return false;
      if (applied.area !== 'All Areas' && v.area !== applied.area) return false;
      if (applied.minRating > 0 && v.rating < applied.minRating) return false;
      if (applied.query.trim()) {
        const q = applied.query.toLowerCase();
        const hit =
          v.ownerName.toLowerCase().includes(q) ||
          v.area.toLowerCase().includes(q) ||
          v.vehicleName.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [vehicles, applied]);

  const handleApply = () => {
    setFilters(draft);
    setApplied(draft);
  };

  const handleReset = () => {
    const clean = { query: '', vehicleType: 'All', area: 'All Areas', minRating: 0 };
    setDraft(clean);
    setApplied(clean);
    resetFilters();
  };

  return (
    <PageContainer title="Search & Filter">
      <Breadcrumb items={[{ label: 'Search & Filter' }]} />

      <div className="mb-4 rounded-2xl border border-border-light bg-white p-4">
        <div className="mb-4">
          <SearchBar
            value={draft.query}
            onChange={(val) => setDraft((prev) => ({ ...prev, query: val }))}
            placeholder="Search area or owner name..."
            onSubmit={handleApply}
          />
        </div>

        <div className="mb-3.5 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-secondary">Vehicle Type</span>
          <div className="flex flex-wrap items-center gap-2">
            {categoryOptions.map((type) => (
              <VehicleCategoryCard
                key={type}
                label={type}
                active={draft.vehicleType === type}
                onClick={() => setDraft((prev) => ({ ...prev, vehicleType: type }))}
              />
            ))}
          </div>
        </div>

        <Select
          id="filterArea"
          label="Area"
          value={draft.area}
          options={SURAT_AREAS}
          onChange={(e) => setDraft((prev) => ({ ...prev, area: e.target.value }))}
        />

        <div className="mb-3.5 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-secondary">Rating</span>
          <div className="flex items-center gap-2">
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
          <Button variant="primary" size="lg" fullWidth onClick={handleApply}>
            Apply Filter
          </Button>
          <Button variant="outline" size="md" fullWidth onClick={handleReset}>
            Reset
          </Button>
        </div>
      </div>

      <div className="mb-2.5 text-[13px] font-semibold text-secondary">
        Showing {results.length} matching tempo{results.length === 1 ? '' : 's'}
      </div>

      {results.length === 0 ? (
        <EmptyState
          title="No Matching Tempos"
          description="Try relaxing your area, vehicle type, or rating filter."
          action={
            <Button variant="primary" size="sm" onClick={handleReset}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-3 md:grid md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {results.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
