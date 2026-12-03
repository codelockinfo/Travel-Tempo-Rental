import { AppLayout } from '../../components/layout/AppLayout';
import { SectionHeader } from '../../components/common/SectionHeader';

export function MyVehicles() {
  return (
    <AppLayout>
      <SectionHeader
        title="My Vehicles"
        subtitle="Manage, edit, or delete your listed tempos"
      />
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-xs text-gray-500">
        Personal vehicle management placeholder.
      </div>
    </AppLayout>
  );
}
