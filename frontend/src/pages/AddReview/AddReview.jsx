import { useParams } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { SectionHeader } from '../../components/common/SectionHeader';

export function AddReview() {
  const { id } = useParams();

  return (
    <AppLayout>
      <SectionHeader
        title="Add Review"
        subtitle={`Share feedback for vehicle #${id}`}
      />
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-xs text-gray-500">
        Customer review form placeholder.
      </div>
    </AppLayout>
  );
}
