import { useEffect, useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Loader } from '../../components/common/Loader';
import { SearchBar } from '../../components/common/SearchBar';
import { SectionHeading } from '../../components/common/SectionHeading';
import { PageContainer } from '../../components/layout/PageContainer';
import { GoogleBusinessCard } from '../../components/vehicle/GoogleBusinessCard';
import { VehicleCard } from '../../components/vehicle/VehicleCard';
import { VehicleCategoryCard } from '../../components/vehicle/VehicleCategoryCard';
import { VehicleListItem } from '../../components/vehicle/VehicleListItem';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';

export function NearbyTempos() {
  const navigate = useNavigate();
  const {
    selectedLocation,
    selectedCity,
    setIsLocationPopupOpen,
    vehicles,
    vehicleTypes,
    googleBusinesses,
    googleStatus,
    vehiclesLoading,
    filters,
    setFilters,
  } = useAppContext();

  const [searchText, setSearchText] = useState(filters.query || '');
  const [selectedCategory, setSelectedCategory] = useState(filters.vehicleType || 'All');

  useEffect(() => {
    setSearchText(filters.query || '');
  }, [filters.query]);

  useEffect(() => {
    setSelectedCategory(filters.vehicleType || 'All');
  }, [filters.vehicleType]);

  const locationTitle = selectedLocation.city || selectedCity;

  const quickCategories = useMemo(
    () => ['All', ...vehicleTypes],
    [vehicleTypes]
  );

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (v.status !== 'Active') return false;
      if (selectedCategory !== 'All' && v.vehicleType !== selectedCategory) return false;
      if (filters.area && filters.area.trim()) {
        const areaQ = filters.area.trim().toLowerCase();
        const areaMatch =
          (v.area || '').toLowerCase().includes(areaQ) ||
          (v.address || '').toLowerCase().includes(areaQ);
        if (!areaMatch) return false;
      }
      if (Number(filters.minRating) > 0 && Number(v.rating || 0) < Number(filters.minRating)) {
        return false;
      }
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        const match =
          (v.ownerName || '').toLowerCase().includes(q) ||
          (v.ownerEmail || '').toLowerCase().includes(q) ||
          (v.vehicleName || '').toLowerCase().includes(q) ||
          (v.vehicleType || '').toLowerCase().includes(q) ||
          (v.area || '').toLowerCase().includes(q) ||
          (v.city || '').toLowerCase().includes(q) ||
          (v.address || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [vehicles, selectedCategory, searchText, filters.area, filters.minRating]);

  const filteredGoogleBusinesses = useMemo(() => {
    if (!searchText.trim()) return googleBusinesses;
    const q = searchText.toLowerCase();
    return googleBusinesses.filter(
      (b) =>
        b.businessName.toLowerCase().includes(q) ||
        (b.address || '').toLowerCase().includes(q)
    );
  }, [googleBusinesses, searchText]);

  return (
    <PageContainer title="Nearby Tempos">
      <Breadcrumb items={[{ label: 'Nearby Tempos' }]} />

      <SectionHeading
        title={`Tempo Rentals in ${locationTitle}`}
        subtitle="Find trusted tempo rental services near your selected location."
      />

      <div className="mb-3">
        <SearchBar
          value={searchText}
          onChange={setSearchText}
          placeholder="Search name, vehicle, email, or area..."
        />
      </div>

      <div className="mb-3.5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {quickCategories.map((cat) => (
          <VehicleCategoryCard
            key={cat}
            label={cat}
            active={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat)}
          />
        ))}
      </div>

      {vehiclesLoading ? (
        <Loader label={`Searching tempos in ${locationTitle}...`} />
      ) : filteredVehicles.length === 0 && filteredGoogleBusinesses.length === 0 ? (
        <EmptyState
          title="No tempo rentals found in this area."
          description={
            googleStatus?.error
              ? googleStatus.error
              : 'Try searching nearby areas or selecting another location.'
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsLocationPopupOpen(true)}
              >
                Change Location
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchText('');
                }}
              >
                Reset Search
              </Button>
            </div>
          }
        />
      ) : (
        <>
          {filteredVehicles.length > 0 && (
            <section className="mb-5">
              <div className="mb-2.5 text-xs font-bold text-secondary">
                Happy Traveller Vehicles ({filteredVehicles.length})
              </div>

              <div className="lg:hidden">
                <div className="flex flex-col gap-3">
                  {filteredVehicles.map((vehicle) => (
                    <VehicleListItem key={vehicle.id} vehicle={vehicle} />
                  ))}
                </div>
              </div>

              <div className="hidden lg:grid lg:grid-cols-3 lg:gap-5">
                {filteredVehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            </section>
          )}

          {filteredGoogleBusinesses.length > 0 && (
            <section className="mb-5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-bold text-secondary">
                  Other Nearby Rental Businesses ({filteredGoogleBusinesses.length})
                </span>
                <span className="text-[11px] text-muted">Source: Google Places</span>
              </div>

              <div className="flex flex-col gap-3 lg:grid lg:grid-cols-3 lg:gap-5">
                {filteredGoogleBusinesses.map((biz) => (
                  <GoogleBusinessCard key={biz.id} business={biz} />
                ))}
              </div>
            </section>
          )}

          <div className="mt-4 lg:hidden">
            <Button
              variant="secondary"
              size="md"
              fullWidth
              icon={<MapPin size={16} className="text-primary" />}
              onClick={() => setIsLocationPopupOpen(true)}
            >
              Change Area / Location
            </Button>
          </div>
        </>
      )}
    </PageContainer>
  );
}
