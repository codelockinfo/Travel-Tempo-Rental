import { AppLayout } from '../../components/layout/AppLayout';
import { SectionHeader } from '../../components/common/SectionHeader';

export function NearbyTempos() {
  return (
    <AppLayout>
      <SectionHeader
        title="Nearby Tempos"
        subtitle="Find available tempos around your current location"
      />
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-xs text-gray-500">
        Nearby Tempos page placeholder.
      </div>
    </AppLayout>
  );
}
