import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Eye, Image as ImageIcon, Search, Star, Trash2, XCircle } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminModal } from '../../components/admin/AdminModal';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { APP_CONFIG } from '../../constants/appConfig';
import { useAppContext } from '../../context/AppContext';
import {
  deleteAdminReview,
  fetchAdminReviews,
  updateAdminReviewStatus,
} from '../../services/adminService';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const RATING_FILTERS = [
  { value: 'all', label: 'All Ratings' },
  { value: '5', label: '5 ★' },
  { value: '4', label: '4 ★' },
  { value: '3', label: '3 ★' },
  { value: '2', label: '2 ★' },
  { value: '1', label: '1 ★' },
];

function resolvePhotoUrl(photo) {
  if (!photo || typeof photo !== 'string') return '';
  if (photo.startsWith('http') || photo.startsWith('data:')) return photo;
  if (photo.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${photo}`;
  return photo;
}

function getReviewPhotos(item) {
  if (!item) return [];
  let raw = [];
  if (Array.isArray(item.review_images)) {
    raw = item.review_images;
  } else if (typeof item.review_images === 'string' && item.review_images.trim()) {
    try {
      const parsed = JSON.parse(item.review_images);
      if (Array.isArray(parsed)) raw = parsed;
    } catch {
      raw = [];
    }
  }
  if (raw.length === 0 && item.review_image) {
    raw = [item.review_image];
  }
  return raw.map(resolvePhotoUrl).filter(Boolean);
}

function formatDateTime(value) {
  if (!value) return '—';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminReviews() {
  const { selectedLocation, merchant, refreshReviews, refreshLocationTempos } = useAppContext();
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [viewItem, setViewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const loadReviews = useCallback(async (searchValue, statusValue, ratingValue, pageValue = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminReviews({
        search: searchValue,
        status: statusValue,
        rating: ratingValue,
        page: pageValue,
        limit: 10,
      });
      setReviews(res.data?.items || []);
      setPagination(res.data?.pagination || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadReviews(search, statusFilter, ratingFilter, 1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, statusFilter, ratingFilter, loadReviews]);

  const handleStatusChange = async (item, nextStatus) => {
    setActionLoading(true);
    setError('');
    try {
      const res = await updateAdminReviewStatus(item.id, nextStatus);
      await Promise.all([
        loadReviews(search, statusFilter, ratingFilter, pagination.page),
        refreshReviews(),
        refreshLocationTempos(selectedLocation, merchant?.id),
      ]);
      if (viewItem && viewItem.id === item.id) {
        setViewItem(res.data?.review || { ...viewItem, status: nextStatus });
      }
      showToast(res.message || `Review marked as ${nextStatus}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    setError('');
    try {
      await deleteAdminReview(deleteTarget.id);
      const deletedName = deleteTarget.reviewer_name;
      setDeleteTarget(null);
      if (viewItem && viewItem.id === deleteTarget.id) {
        setViewItem(null);
      }
      await Promise.all([
        loadReviews(search, statusFilter, ratingFilter, pagination.page),
        refreshReviews(),
        refreshLocationTempos(selectedLocation, merchant?.id),
      ]);
      showToast(`Review from "${deletedName}" deleted.`);
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setActionLoading(false);
    }
  };

  const viewPhotos = getReviewPhotos(viewItem);

  return (
    <AdminLayout
      title="Reviews"
      subtitle="Approve, reject, or manage customer reviews before they appear publicly"
    >
      <div className="space-y-4">
        {/* Search & Filter Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by customer, mobile, city, tempo, owner..."
              className="w-full rounded-xl border border-gray-300 bg-white py-2 pl-10 pr-3.5 text-sm font-normal text-[#111111] placeholder:text-gray-400 focus:border-[#FFB900] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 rounded-xl bg-[#F5F5F5] p-1">
              {STATUS_FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setStatusFilter(item.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    statusFilter === item.value
                      ? 'bg-[#111111] text-white'
                      : 'text-gray-600 hover:text-[#111111]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              aria-label="Filter by rating"
              className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-[#111111] focus:border-[#FFB900] focus:outline-none"
            >
              {RATING_FILTERS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            {feedback}
          </div>
        )}

        {/* Reviews Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
          {loading ? (
            <div className="p-8">
              <Loader label="Loading reviews..." />
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 p-10 text-center text-sm font-normal text-gray-500">
              <Star className="h-7 w-7 text-gray-300" />
              <p>No reviews matched your search or filter.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-gray-100 bg-[#F5F5F5]/70 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Tempo / Owner</th>
                    <th className="px-4 py-3.5">Rating</th>
                    <th className="px-4 py-3.5">Review</th>
                    <th className="px-4 py-3.5">Submitted</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {reviews.map((item) => {
                    const photos = getReviewPhotos(item);
                    const isApproved = item.status === 'approved';
                    const isRejected = item.status === 'rejected';
                    return (
                      <tr key={item.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#111111]">
                            {item.reviewer_name}
                            {item.reviewer_city ? (
                              <span className="ml-1.5 text-xs font-normal text-gray-500">
                                · {item.reviewer_city}
                              </span>
                            ) : null}
                          </p>
                          <p className="text-xs font-normal text-gray-500">
                            {[item.reviewer_mobile, item.reviewer_email].filter(Boolean).join(' · ') || '—'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <p className="font-medium text-[#111111]">{item.vehicle_name}</p>
                          <p className="font-normal text-gray-500">{item.owner_name}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                            <Star size={12} fill="#FFB900" color="#FFB900" />
                            {Number(item.rating || 5)}.0
                          </span>
                        </td>
                        <td className="max-w-xs px-4 py-3.5 text-xs font-normal text-gray-600">
                          <p className="line-clamp-2">{item.review_text}</p>
                          {photos.length > 0 && (
                            <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-gray-500">
                              <ImageIcon className="h-3 w-3" /> {photos.length}{' '}
                              {photos.length === 1 ? 'photo' : 'photos'}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-normal text-gray-500">
                          {formatDateTime(item.created_at)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={item.status || 'pending'} />
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewItem(item)}
                              title="View Review"
                              aria-label={`View review from ${item.reviewer_name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#111111] transition-colors hover:bg-gray-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            {!isApproved && (
                              <button
                                type="button"
                                disabled={actionLoading}
                                onClick={() => handleStatusChange(item, 'approved')}
                                title="Approve Review"
                                aria-label={`Approve review from ${item.reviewer_name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-100"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {!isRejected && (
                              <button
                                type="button"
                                disabled={actionLoading}
                                onClick={() => handleStatusChange(item, 'rejected')}
                                title="Reject Review"
                                aria-label={`Reject review from ${item.reviewer_name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-800 transition-colors hover:bg-amber-100"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              title="Delete Review"
                              aria-label={`Delete review from ${item.reviewer_name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-700 transition-colors hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-xs text-gray-600">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} reviews)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => loadReviews(search, statusFilter, ratingFilter, pagination.page - 1)}
                  className="rounded-lg border border-gray-200 px-3 py-1 font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => loadReviews(search, statusFilter, ratingFilter, pagination.page + 1)}
                  className="rounded-lg border border-gray-200 px-3 py-1 font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* View Review Modal */}
      <AdminModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={`Review by ${viewItem?.reviewer_name || ''}`}
        subtitle={viewItem ? formatDateTime(viewItem.created_at) : ''}
        maxWidth="max-w-lg"
      >
        {viewItem && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-[#F5F5F5] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="font-medium text-gray-600">Status</span>
                <StatusBadge status={viewItem.status || 'pending'} />
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-800">
                <Star size={12} fill="#FFB900" color="#FFB900" />
                {Number(viewItem.rating || 5)}.0 / 5
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Customer Name</p>
                <p className="mt-0.5 font-medium text-[#111111]">{viewItem.reviewer_name}</p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Mobile Number</p>
                <p className="mt-0.5 font-medium text-[#111111]">
                  {viewItem.reviewer_mobile || '—'}
                </p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Email</p>
                <p className="mt-0.5 truncate font-medium text-[#111111]">
                  {viewItem.reviewer_email || '—'}
                </p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">City</p>
                <p className="mt-0.5 font-medium text-[#111111]">
                  {viewItem.reviewer_city || '—'}
                </p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3 sm:col-span-2">
                <p className="font-normal text-gray-500">Tempo &amp; Owner</p>
                <p className="mt-0.5 font-medium text-[#111111]">
                  {viewItem.vehicle_name}
                  {viewItem.vehicle_capacity ? ` (${viewItem.vehicle_capacity})` : ''} · Owner:{' '}
                  {viewItem.owner_name}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 p-3">
              <p className="font-normal text-gray-500">Review Comment</p>
              <p className="mt-1 whitespace-pre-line font-normal leading-relaxed text-[#111111]">
                {viewItem.review_text}
              </p>
            </div>

            {viewPhotos.length > 0 && (
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="mb-2 font-normal text-gray-500">
                  Uploaded Photos ({viewPhotos.length})
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {viewPhotos.map((url, idx) => (
                    <a
                      key={`${viewItem.id}-img-${idx}`}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                    >
                      <img
                        src={url}
                        alt={`Review upload ${idx + 1}`}
                        className="h-24 w-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Button
                variant="outline"
                onClick={() => setViewItem(null)}
                className="!rounded-xl !font-medium"
              >
                Close
              </Button>
              {viewItem.status !== 'rejected' && (
                <Button
                  variant="outline"
                  disabled={actionLoading}
                  onClick={() => handleStatusChange(viewItem, 'rejected')}
                  className="!rounded-xl !border-amber-200 !bg-amber-50 !font-medium !text-amber-800 hover:!bg-amber-100"
                >
                  Reject
                </Button>
              )}
              {viewItem.status !== 'approved' && (
                <Button
                  variant="primary"
                  disabled={actionLoading}
                  onClick={() => handleStatusChange(viewItem, 'approved')}
                  className="!rounded-xl !font-medium"
                >
                  Approve Review
                </Button>
              )}
              <Button
                variant="secondary"
                className="!rounded-xl !bg-red-600 !font-medium !text-white hover:!bg-red-700"
                onClick={() => setDeleteTarget(viewItem)}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Delete Review Confirmation Modal */}
      <AdminModal
        open={Boolean(deleteTarget)}
        onClose={() => !actionLoading && setDeleteTarget(null)}
        title={`Delete review from "${deleteTarget?.reviewer_name}"?`}
        subtitle="Are you sure you want to delete this customer review permanently?"
        maxWidth="max-w-md"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={actionLoading}
            className="!rounded-xl !font-medium"
          >
            Cancel
          </Button>
          <Button
            variant="secondary"
            className="!rounded-xl !bg-red-600 !font-medium !text-white hover:!bg-red-700"
            onClick={handleConfirmDelete}
            disabled={actionLoading}
          >
            {actionLoading ? 'Deleting...' : 'Yes, Delete'}
          </Button>
        </div>
      </AdminModal>
    </AdminLayout>
  );
}
