import { Search, SlidersHorizontal, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { SectionHeader } from '../../components/common/SectionHeader';
import { Loader } from '../../components/common/Loader';
import { useApiStatus } from '../../hooks/useApiStatus';
import { ROUTES } from '../../constants/routes';

export function Home() {
  const apiStatus = useApiStatus();

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Search Trigger */}
        <Link
          to={ROUTES.SEARCH_FILTER}
          className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500 shadow-sm"
        >
          <span className="flex items-center gap-2">
            <Search className="h-4 w-4 text-[#FFB900]" />
            Search tempo by area or type...
          </span>
          <SlidersHorizontal className="h-4 w-4 text-[#111111]" />
        </Link>

        {/* System / API Connection Status Card (Setup Verification) */}
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <SectionHeader
            title="System Connection"
            subtitle="Backend & MySQL setup status"
          />
          {apiStatus.loading ? (
            <Loader label="Checking backend connection..." />
          ) : apiStatus.ok ? (
            <div className="flex items-center gap-2.5 rounded-xl bg-green-50 p-3 text-xs text-green-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
              <div>
                <p className="font-semibold">API &amp; Database Connected</p>
                <p className="text-green-700">
                  Database: {apiStatus.data?.databaseName || 'travel_tempo_rental'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">Backend / DB Not Connected</p>
                <p className="text-amber-800">{apiStatus.error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Placeholder for Featured Tempos */}
        <div>
          <SectionHeader
            title="Popular Tempos in Surat"
            subtitle="Tempo listings will appear here"
            action={
              <Link to={ROUTES.NEARBY_TEMPOS} className="text-xs font-semibold text-[#111111] underline">
                See Nearby
              </Link>
            }
          />
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-xs text-gray-500">
            Home page architecture ready for vehicle listings.
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
