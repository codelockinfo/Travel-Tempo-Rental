import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Eye, MessageSquare, RotateCcw, Search, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminModal } from '../../components/admin/AdminModal';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import {
  deleteAdminInquiry,
  fetchAdminInquiries,
  updateAdminInquiryStatus,
} from '../../services/adminService';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'resolved', label: 'Resolved' },
];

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

export function AdminInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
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

  const loadInquiries = useCallback(async (searchValue, statusValue, pageValue = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminInquiries({
        search: searchValue,
        status: statusValue,
        page: pageValue,
        limit: 10,
      });
      setInquiries(res.data?.items || []);
      setPagination(res.data?.pagination || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadInquiries(search, statusFilter, 1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, statusFilter, loadInquiries]);

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'new' ? 'resolved' : 'new';
    setActionLoading(true);
    setError('');
    try {
      const res = await updateAdminInquiryStatus(item.id, nextStatus);
      await loadInquiries(search, statusFilter, pagination.page);
      if (viewItem && viewItem.id === item.id) {
        setViewItem(res.data?.inquiry || { ...viewItem, status: nextStatus });
      }
      showToast(res.message || `Inquiry marked as ${nextStatus}.`);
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
      await deleteAdminInquiry(deleteTarget.id);
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      if (viewItem && viewItem.id === deleteTarget.id) {
        setViewItem(null);
      }
      await loadInquiries(search, statusFilter, pagination.page);
      showToast(`Inquiry from "${deletedName}" deleted.`);
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminLayout
      title="Inquiries"
      subtitle="View and manage customer inquiries submitted from the Contact Us page"
    >
      <div className="space-y-4">
        {/* Search & Filter Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, mobile, email, topic..."
              className="w-full rounded-xl border border-gray-300 bg-white py-2 pl-10 pr-3.5 text-sm font-normal text-[#111111] placeholder:text-gray-400 focus:border-[#FFB900] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-[#F5F5F5] p-1">
            {STATUS_FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatusFilter(item.value)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === item.value
                    ? 'bg-[#111111] text-white'
                    : 'text-gray-600 hover:text-[#111111]'
                }`}
              >
                {item.label}
              </button>
            ))}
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

        {/* Inquiries Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
          {loading ? (
            <div className="p-8">
              <Loader label="Loading inquiries..." />
            </div>
          ) : inquiries.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 p-10 text-center text-sm font-normal text-gray-500">
              <MessageSquare className="h-7 w-7 text-gray-300" />
              <p>No inquiries matched your search or filter.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-gray-100 bg-[#F5F5F5]/70 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Topic</th>
                    <th className="px-4 py-3.5">Message</th>
                    <th className="px-4 py-3.5">Submitted</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {inquiries.map((item) => {
                    const isNew = item.status === 'new';
                    return (
                      <tr key={item.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#111111]">{item.name}</p>
                          <p className="text-xs font-normal text-gray-500">
                            {[item.mobile_number, item.email].filter(Boolean).join(' · ')}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <p className="font-medium text-[#111111]">{item.topic}</p>
                          {item.area && (
                            <p className="font-normal text-gray-500">{item.area}</p>
                          )}
                        </td>
                        <td className="max-w-xs px-4 py-3.5 text-xs font-normal text-gray-600">
                          <p className="line-clamp-2">{item.message}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-normal text-gray-500">
                          {formatDateTime(item.created_at)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewItem(item)}
                              title="View Inquiry"
                              aria-label={`View inquiry from ${item.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#111111] transition-colors hover:bg-gray-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() => handleToggleStatus(item)}
                              title={isNew ? 'Mark as Resolved' : 'Reopen Inquiry'}
                              aria-label={`${isNew ? 'Resolve' : 'Reopen'} inquiry from ${item.name}`}
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                                isNew
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                              }`}
                            >
                              {isNew ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                <RotateCcw className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              title="Delete Inquiry"
                              aria-label={`Delete inquiry from ${item.name}`}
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
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} inquiries)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => loadInquiries(search, statusFilter, pagination.page - 1)}
                  className="rounded-lg border border-gray-200 px-3 py-1 font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => loadInquiries(search, statusFilter, pagination.page + 1)}
                  className="rounded-lg border border-gray-200 px-3 py-1 font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* View Inquiry Modal */}
      <AdminModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={`Inquiry from ${viewItem?.name || ''}`}
        subtitle={viewItem ? formatDateTime(viewItem.created_at) : ''}
        maxWidth="max-w-md"
      >
        {viewItem && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-[#F5F5F5] px-4 py-3">
              <span className="font-medium text-gray-600">Status</span>
              <StatusBadge status={viewItem.status} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Customer Name</p>
                <p className="mt-0.5 font-medium text-[#111111]">{viewItem.name}</p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Mobile Number</p>
                <p className="mt-0.5 font-medium text-[#111111]">{viewItem.mobile_number}</p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Email</p>
                <p className="mt-0.5 truncate font-medium text-[#111111]">
                  {viewItem.email || '—'}
                </p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Topic</p>
                <p className="mt-0.5 font-medium text-[#111111]">{viewItem.topic}</p>
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 p-3">
              <p className="font-normal text-gray-500">Message</p>
              <p className="mt-1 whitespace-pre-line font-normal leading-relaxed text-[#111111]">
                {viewItem.message}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button
                variant="outline"
                onClick={() => setViewItem(null)}
                className="!rounded-xl !font-medium"
              >
                Close
              </Button>
              <Button
                variant={viewItem.status === 'new' ? 'primary' : 'outline'}
                disabled={actionLoading}
                onClick={() => handleToggleStatus(viewItem)}
                className="!rounded-xl !font-medium"
              >
                {viewItem.status === 'new' ? 'Mark Resolved' : 'Reopen'}
              </Button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Delete Inquiry Confirmation Modal */}
      <AdminModal
        open={Boolean(deleteTarget)}
        onClose={() => !actionLoading && setDeleteTarget(null)}
        title={`Delete inquiry from "${deleteTarget?.name}"?`}
        subtitle="Are you sure you want to delete this inquiry permanently?"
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
