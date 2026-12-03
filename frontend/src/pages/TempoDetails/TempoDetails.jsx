import { useParams } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { SectionHeader } from '../../components/common/SectionHeader';

export function TempoDetails() {
  const { id } = useParams();

  return (
    <AppLayout>
      <SectionHeader
        title="Tempo Details"
        subtitle={`Vehicle ID: ${id}`}
      />
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-xs text-gray-500">
        Tempo Details, owner info, photos, and reviews will be rendered here.
      </div>
    </AppLayout>
  );
}
