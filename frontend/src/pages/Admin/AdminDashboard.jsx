import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Star,
  Tags,
  Truck,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { Loader } from '../../components/common/Loader';
import { ROUTES } from '../../constants/routes';
import { fetchAdminDashboard } from '../../services/adminService';

const DATE_RANGES = [
  { value: '7d', label: 'Last 7 Days' },
  { value: 'today', label: 'Today' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'all', label: 'All Time' },
];

const CATEGORY_COLORS = ['#FFB900', '#111111', '#10B981', '#3B82F6', '#8B5CF6', '#9CA3AF'];

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

function ActivityBarChart({ data = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data.length) {
    return (
      <div className="flex h-56 items-center justify-center text-xs text-gray-400">
        No registration activity in the selected period.
      </div>
    );
  }

  const maxVal = Math.max(
    ...data.map((d) => Math.max(d.merchants || 0, d.tempos || 0)),
    1
  );

  // Show at most ~7 evenly spaced X-axis labels so dates never crowd or cause horizontal scroll
  const labelStep = data.length > 8 ? Math.ceil(data.length / 7) : 1;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#111111]" />
          Merchants
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#FFB900]" />
          Tempos
        </span>
      </div>

      <div className="relative flex h-56 w-full items-end gap-1.5 border-b border-l border-gray-200 px-2 pt-9 pb-2 sm:gap-2 sm:px-3">
        {/* Horizontal guide lines */}
        <div className="pointer-events-none absolute inset-x-0 top-9 bottom-2 flex flex-col justify-between">
          {[1, 0.5, 0].map((tick, idx) => (
            <div key={idx} className="w-full border-t border-dashed border-gray-100" />
          ))}
        </div>

        {data.map((item, idx) => {
          const mHeight = Math.max(((item.merchants || 0) / maxVal) * 136, item.merchants ? 10 : 3);
          const tHeight = Math.max(((item.tempos || 0) / maxVal) * 136, item.tempos ? 10 : 3);
          const isHovered = hoveredIdx === idx;
          const showLabel =
            idx === 0 || idx === data.length - 1 || idx % labelStep === 0;
          const xAxisLabel = item.label || formatShortDate(item.date);
          const tooltipText = item.tooltipLabel || formatShortDate(item.date);
          const tooltipPosition =
            data.length <= 2
              ? 'left-1/2 -translate-x-1/2'
              : idx === 0
              ? 'left-0'
              : idx === data.length - 1
              ? 'right-0'
              : 'left-1/2 -translate-x-1/2';

          return (
            <div
              key={item.date}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative z-10 flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              {isHovered && (
                <div
                  className={`absolute -top-8 z-20 whitespace-nowrap rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-normal text-white shadow-md ${tooltipPosition}`}
                >
                  {tooltipText}: {item.merchants}M · {item.tempos}T
                </div>
              )}
              <div className="flex w-full items-end justify-center gap-0.5 sm:gap-1">
                <div
                  style={{ height: `${mHeight}px` }}
                  className="max-w-3.5 flex-1 rounded-t-md bg-[#111111] transition-all sm:max-w-4"
                  title={`Merchants: ${item.merchants}`}
                />
                <div
                  style={{ height: `${tHeight}px` }}
                  className="max-w-3.5 flex-1 rounded-t-md bg-[#FFB900] transition-all sm:max-w-4"
                  title={`Tempos: ${item.tempos}`}
                />
              </div>
              <span className="h-4 whitespace-nowrap text-[10px] font-normal text-gray-500">
                {showLabel ? xAxisLabel : ''}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CategoryDonutChart({ categories = [], totalTempos = 0 }) {
  if (!categories.length || totalTempos === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-xs text-gray-400">
        No tempo categories in the selected period.
      </div>
    );
  }

  // Group smaller tail categories into "Others" so the chart & legend stay clean without scrolling
  const displayCategories =
    categories.length > 6
      ? [
          ...categories.slice(0, 5),
          {
            category: `Others (${categories.length - 5})`,
            total: categories.slice(5).reduce((sum, item) => sum + item.total, 0),
          },
        ]
      : categories;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="flex flex-col items-center gap-6 py-2 sm:flex-row">
      <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
        <svg className="h-40 w-40 -rotate-90" viewBox="0 0 140 140">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="transparent"
            stroke="#F3F4F6"
            strokeWidth="16"
          />
          {displayCategories.map((item, idx) => {
            const percent = item.total / totalTempos;
            const dashLength = percent * circumference;
            const dashOffset = -cumulativePercent * circumference;
            cumulativePercent += percent;

            return (
              <circle
                key={item.category}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                strokeWidth="16"
                strokeDasharray={`${dashLength} ${circumference}`}
                strokeDashoffset={dashOffset}
              />
            );
          })}
        </svg>
        <div className="absolute text-center">
          <p className="text-xl font-semibold text-[#111111]">{totalTempos}</p>
          <p className="text-[11px] font-normal text-gray-500">Tempos</p>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2.5">
        {displayCategories.map((item, idx) => {
          const pct = Math.round((item.total / totalTempos) * 100);
          const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
          return (
            <div key={item.category} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex min-w-0 items-center gap-2 font-medium text-[#111111]">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate" title={item.category}>
                    {item.category}
                  </span>
                </span>
                <span className="shrink-0 font-normal text-gray-500">
                  {item.total} ({pct}%)
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const [range, setRange] = useState('7d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async (selectedRange) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminDashboard(selectedRange);
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard(range);
  }, [range]);

  const stats = data || {
    merchants: { total: 0, active: 0, blocked: 0 },
    tempos: { total: 0, active: 0, inactive: 0 },
    vehicleTypes: { total: 0, active: 0, inactive: 0 },
    reviews: { total: 0, avgRating: null },
    charts: { activityTrend: [], categoryBreakdown: [] },
    recentMerchants: [],
    recentTempos: [],
  };

  const activeRangeLabel = DATE_RANGES.find((r) => r.value === range)?.label || 'Last 7 Days';

  const rangeSelect = (
    <div className="relative inline-flex items-center">
      <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-gray-500" />
      <select
        value={range}
        onChange={(e) => setRange(e.target.value)}
        aria-label="Filter dashboard by date range"
        className="appearance-none rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-9 text-xs font-medium text-[#111111] shadow-xs focus:border-[#FFB900] focus:outline-none"
      >
        {DATE_RANGES.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 text-[10px] text-gray-400">
        ▼
      </span>
    </div>
  );

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Welcome back, Admin"
      actions={rangeSelect}
    >
      <div className="space-y-5">
        {/* Mobile Date Filter (shown only on < sm since header actions hide on xs) */}
        <div className="flex justify-end sm:hidden">{rangeSelect}</div>

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10">
            <Loader label="Loading dashboard metrics..." />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <p className="font-medium">Failed to load dashboard</p>
            <p className="mt-1 text-xs">{error}</p>
            <button
              type="button"
              onClick={() => loadDashboard(range)}
              className="mt-3 rounded-xl bg-[#111111] px-3 py-1.5 text-xs font-medium text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#FFB900]">
                  <Users className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-normal text-gray-500">Total Merchants</p>
                  <p className="mt-0.5 text-2xl font-semibold text-[#111111]">
                    {stats.merchants.total}
                  </p>
                  <p className="mt-0.5 text-[11px] font-normal text-gray-500">
                    {stats.merchants.active} Active · {stats.merchants.blocked} Blocked
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Truck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-normal text-gray-500">Total Tempos</p>
                  <p className="mt-0.5 text-2xl font-semibold text-[#111111]">
                    {stats.tempos.total}
                  </p>
                  <p className="mt-0.5 text-[11px] font-normal text-gray-500">
                    {stats.tempos.active} Active · {stats.tempos.inactive} Inactive
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Tags className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-normal text-gray-500">Vehicle Types</p>
                  <p className="mt-0.5 text-2xl font-semibold text-[#111111]">
                    {stats.vehicleTypes?.total || 0}
                  </p>
                  <p className="mt-0.5 text-[11px] font-normal text-gray-500">
                    {stats.vehicleTypes?.active || 0} Active · {stats.vehicleTypes?.inactive || 0} Inactive
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <Star className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-normal text-gray-500">Customer Reviews</p>
                  <p className="mt-0.5 text-2xl font-semibold text-[#111111]">
                    {stats.reviews?.total || 0}
                  </p>
                  <p className="mt-0.5 text-[11px] font-normal text-gray-500">
                    {stats.reviews?.avgRating
                      ? `${stats.reviews.avgRating} ★ Avg Rating`
                      : 'No ratings yet'}
                  </p>
                </div>
              </div>
            </div>

            {/* Graphs Row */}
            <div className="grid gap-5 lg:grid-cols-2">
              <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
                <div className="mb-3">
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Merchants &amp; Tempos Activity
                  </h2>
                  <p className="text-xs font-normal text-gray-500">
                    Registrations over time ({activeRangeLabel})
                  </p>
                </div>
                <ActivityBarChart data={stats.charts?.activityTrend || []} />
              </section>

              <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
                <div className="mb-3">
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Tempos by Category
                  </h2>
                  <p className="text-xs font-normal text-gray-500">
                    Fleet distribution across vehicle types ({activeRangeLabel})
                  </p>
                </div>
                <CategoryDonutChart
                  categories={stats.charts?.categoryBreakdown || []}
                  totalTempos={stats.tempos.total}
                />
              </section>
            </div>

            {/* Recent Lists */}
            <div className="grid gap-5 lg:grid-cols-2">
              <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
                  <div>
                    <h2 className="text-sm font-semibold text-[#111111]">Recent Merchants</h2>
                    <p className="text-xs font-normal text-gray-500">
                      Latest registered tempo owners
                    </p>
                  </div>
                  <Link
                    to={ROUTES.ADMIN_MERCHANTS}
                    className="text-xs font-medium text-[#111111] underline"
                  >
                    View All
                  </Link>
                </div>
                {stats.recentMerchants.length === 0 ? (
                  <p className="p-6 text-center text-xs text-gray-500">
                    No merchants found for this period.
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {stats.recentMerchants.map((merchant) => (
                      <Link
                        key={merchant.id}
                        to={`/admin/merchants/${merchant.id}`}
                        className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-gray-50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#111111]">
                            {merchant.name}
                          </p>
                          <p className="truncate text-xs font-normal text-gray-500">
                            {merchant.mobile_number} · {[merchant.area, merchant.city].filter(Boolean).join(', ')}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="rounded-lg bg-[#F5F5F5] px-2 py-1 text-[11px] font-medium text-[#111111]">
                            {merchant.tempo_count} {merchant.tempo_count === 1 ? 'Tempo' : 'Tempos'}
                          </span>
                          <StatusBadge status={merchant.status} />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </section>

              <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
                  <div>
                    <h2 className="text-sm font-semibold text-[#111111]">Recent Tempos</h2>
                    <p className="text-xs font-normal text-gray-500">
                      Latest vehicles listed by merchants
                    </p>
                  </div>
                </div>
                {stats.recentTempos.length === 0 ? (
                  <p className="p-6 text-center text-xs text-gray-500">
                    No tempos found for this period.
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {stats.recentTempos.map((tempo) => (
                      <Link
                        key={tempo.id}
                        to={`/admin/merchants/${tempo.merchant_id}`}
                        className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-gray-50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#111111]">
                            {tempo.vehicle_name}
                          </p>
                          <p className="truncate text-xs font-normal text-gray-500">
                            {[
                              tempo.vehicle_capacity,
                              [tempo.area, tempo.city].filter(Boolean).join(', '),
                              `Owner: ${tempo.merchant_name}`,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {tempo.merchant_status === 'blocked' && (
                            <span className="rounded-md bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-700">
                              Merchant Blocked
                            </span>
                          )}
                          <StatusBadge status={tempo.status} />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
