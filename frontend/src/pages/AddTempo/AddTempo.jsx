import { AppLayout } from '../../components/layout/AppLayout';
import { SectionHeader } from '../../components/common/SectionHeader';

export function AddTempo() {
  return (
    <AppLayout>
      <SectionHeader
        title="Add Your Tempo"
        subtitle="List your tempo for rental on Happy Traveller"
      />
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-xs text-gray-500">
        Add Your Tempo form placeholder.
      </div>
    </AppLayout>
  );
}
