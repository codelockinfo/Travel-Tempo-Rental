import { useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { SearchBar } from '../../components/common/SearchBar';
import { PageContainer } from '../../components/layout/PageContainer';
import { VehicleCard } from '../../components/vehicle/VehicleCard';
import { VehicleCategoryCard } from '../../components/vehicle/VehicleCategoryCard';
import { VehicleListItem } from '../../components/vehicle/VehicleListItem';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';

export function NearbyTempos() {
  const navigate = useNavigate();
  const { vehicles, filters, setFilters } = useAppContext();
  const [searchText, setSearchText] = useState(filters.query || '');
  const [selectedCategory, setSelectedCategory] = useState(filters.vehicleType || 'All');

  const quickCategories = useMemo(() => {
    const names = vehicles
      .filter((v) => v.status === 'Active')
      .map((v) => v.vehicleName)
      .filter(Boolean);
    return ['All', ...Array.from(new Set(names))];
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (v.status !== 'Active') return false;
      if (selectedCategory !== 'All' && v.vehicleName !== selectedCategory) return false;
      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        const match =
          v.ownerName.toLowerCase().includes(q) ||
          v.area.toLowerCase().includes(q) ||
          v.vehicleName.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [vehicles, selectedCategory, searchText]);

  return (
    <PageContainer title="Nearby Tempos">
      <Breadcrumb items={[{ label: 'Nearby Tempos' }]} />

      <div className="mb-3">
        <SearchBar
          value={searchText}
          onChange={setSearchText}
          placeholder="Search owner, area or tempo..."
          onFilterClick={() => {
            setFilters((prev) => ({ ...prev, query: searchText, vehicleType: selectedCategory }));
            navigate(ROUTES.SEARCH_FILTER);
          }}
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

      {filteredVehicles.length === 0 ? (
        <EmptyState
          title="No Nearby Tempos Found"
          description="Try selecting another vehicle category or clearing your search."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setSelectedCategory('All');
                setSearchText('');
              }}
            >
              Show All Tempos
            </Button>
          }
        />
      ) : (
        <>
          <div className="lg:hidden">
            <div className="flex flex-col gap-3">
              {filteredVehicles.map((vehicle) => (
                <VehicleListItem key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>

            <div className="mt-4">
              <Button
                variant="secondary"
                size="md"
                fullWidth
                icon={<MapPin size={16} className="text-primary" />}
                onClick={() => navigate(ROUTES.SEARCH_FILTER)}
              >
                Search in Map / Area Filter
              </Button>
            </div>
          </div>

          <div className="hidden lg:grid lg:grid-cols-3 lg:gap-5">
            {filteredVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        </>
      )}
    </PageContainer>
  );
}
