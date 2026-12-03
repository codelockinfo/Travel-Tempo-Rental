import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ShieldAlert,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { Loader } from '../../components/common/Loader';
import { ROUTES } from '../../constants/routes';
import { fetchAdminDashboard } from '../../services/adminService';

const DATE_RANGES = [
  { value: 'all', label: 'All Time' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '7d', label: 'Last 7 Days' },
  { value: 'today', label: 'Today' },
];

const CATEGORY_COLORS = ['#FFB900', '#111111', '#10B981', '#3B82F6', '#8B5CF6'];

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

      <div className="relative flex h-52 items-end gap-3 border-b border-l border-gray-200 px-3 pt-6 pb-2">
        {/* Horizontal guide lines */}
        <div className="pointer-events-none absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between">
          {[1, 0.5, 0].map((tick, idx) => (
            <div key={idx} className="w-full border-t border-dashed border-gray-100" />
          ))}
        </div>

        {data.map((item, idx) => {
          const mHeight = Math.max(((item.merchants || 0) / maxVal) * 140, item.merchants ? 10 : 3);
          const tHeight = Math.max(((item.tempos || 0) / maxVal) * 140, item.tempos ? 10 : 3);
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={item.date}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative z-10 flex flex-1 flex-col items-center justify-end gap-2"
            >
              {isHovered && (
                <div className="absolute -top-8 z-20 whitespace-nowrap rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-normal text-white shadow-md">
                  {formatShortDate(item.date)}: {item.merchants}M · {item.tempos}T
                </div>
              )}
              <div className="flex items-end gap-1.5">
                <div
                  style={{ height: `${mHeight}px` }}
                  className="w-3.5 rounded-t-md bg-[#111111] transition-all sm:w-5"
                  title={`Merchants: ${item.merchants}`}
                />
                <div
                  style={{ height: `${tHeight}px` }}
                  className="w-3.5 rounded-t-md bg-[#FFB900] transition-all sm:w-5"
                  title={`Tempos: ${item.tempos}`}
                />
              </div>
              <span className="text-[11px] font-normal text-gray-500">
                {formatShortDate(item.date)}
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
          {categories.map((item, idx) => {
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

      <div className="w-full flex-1 space-y-3">
        {categories.map((item, idx) => {
          const pct = Math.round((item.total / totalTempos) * 100);
          const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
          return (
            <div key={item.category} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-[#111111]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                  {item.category}
                </span>
                <span className="font-normal text-gray-500">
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
  const [range, setRange] = useState('all');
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
    charts: { activityTrend: [], categoryBreakdown: [] },
    recentMerchants: [],
    recentTempos: [],
  };

  const activeRangeLabel = DATE_RANGES.find((r) => r.value === range)?.label || 'All Time';

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Welcome back, Admin"
    >
      <div className="space-y-5">
        {/* Filter Bar (Matches reference layout) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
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

          <span className="text-xs font-normal text-gray-500">
            Showing metrics for: <span className="font-medium text-[#111111]">{activeRangeLabel}</span>
          </span>
        </div>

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
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-normal text-gray-500">Active / Blocked Merchants</p>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-emerald-700">
                      {stats.merchants.active}
                    </span>
                    <span className="text-xs text-gray-400">/</span>
                    <span className="text-2xl font-semibold text-red-600">
                      {stats.merchants.blocked}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-normal text-gray-500">
                    {activeRangeLabel}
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
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-normal text-gray-500">Active / Inactive Tempos</p>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-emerald-700">
                      {stats.tempos.active}
                    </span>
                    <span className="text-xs text-gray-400">/</span>
                    <span className="text-2xl font-semibold text-gray-600">
                      {stats.tempos.inactive}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-normal text-gray-500">
                    {activeRangeLabel}
                  </p>
                </div>
              </div>
            </div>

            {/* Graphs Row */}
            <div className="grid gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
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

              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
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
              <section className="rounded-2xl border border-gray-200 bg-white shadow-xs">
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

              <section className="rounded-2xl border border-gray-200 bg-white shadow-xs">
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
                            {tempo.vehicle_type} · {tempo.vehicle_number} · Owner: {tempo.merchant_name}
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
