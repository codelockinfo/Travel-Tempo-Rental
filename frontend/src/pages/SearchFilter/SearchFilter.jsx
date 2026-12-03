import { AppLayout } from '../../components/layout/AppLayout';
import { SectionHeader } from '../../components/common/SectionHeader';
import { InputField } from '../../components/forms/InputField';

export function SearchFilter() {
  return (
    <AppLayout>
      <SectionHeader
        title="Search & Filter"
        subtitle="Filter by area, city, or vehicle type"
      />
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4">
        <InputField
          id="search-location"
          label="Location"
          placeholder="e.g. Adajan, Varachha, Vesu"
        />
        <p className="text-center text-xs text-gray-500">
          Search &amp; Filter results will appear here.
        </p>
      </div>
    </AppLayout>
  );
}
