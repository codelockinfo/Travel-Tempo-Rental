const STATUS_STYLES = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  draft: 'bg-amber-50 text-amber-700 border-amber-200',
  busy: 'bg-amber-50 text-amber-700 border-amber-200',
  blocked: 'bg-red-50 text-red-700 border-red-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  inactive: 'bg-gray-100 text-gray-600 border-gray-200',
};

export function StatusBadge({ status }) {
  const normalized = String(status || 'inactive').toLowerCase();
  const style = STATUS_STYLES[normalized] || STATUS_STYLES.inactive;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          normalized === 'active' ||
          normalized === 'resolved' ||
          normalized === 'approved' ||
          normalized === 'published'
            ? 'bg-emerald-500'
            : normalized === 'new' || normalized === 'scheduled'
            ? 'bg-blue-500'
            : normalized === 'blocked' || normalized === 'rejected'
            ? 'bg-red-500'
            : normalized === 'busy' || normalized === 'pending' || normalized === 'draft'
            ? 'bg-amber-500'
            : 'bg-gray-400'
        }`}
      />
      {normalized}
    </span>
  );
}
