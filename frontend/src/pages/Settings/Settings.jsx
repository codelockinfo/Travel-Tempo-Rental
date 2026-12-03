import { AppLayout } from '../../components/layout/AppLayout';
import { SectionHeader } from '../../components/common/SectionHeader';

export function Settings() {
  return (
    <AppLayout>
      <SectionHeader
        title="Settings"
        subtitle="Manage your profile and app preferences"
      />
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-xs text-gray-500">
        User profile and settings placeholder.
      </div>
    </AppLayout>
  );
}
