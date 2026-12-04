import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, Plus, Search, ShieldBan, ShieldCheck, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminModal } from '../../components/admin/AdminModal';
import { MerchantFormModal } from '../../components/admin/MerchantFormModal';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import {
  createAdminMerchant,
  deleteAdminMerchant,
  fetchAdminMerchants,
  updateAdminMerchant,
  updateAdminMerchantStatus,
} from '../../services/adminService';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'blocked', label: 'Blocked' },
];

export function AdminMerchants() {
  const [merchants, setMerchants] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingMerchant, setEditingMerchant] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const loadMerchants = useCallback(async (searchValue, statusValue, pageValue = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminMerchants({
        search: searchValue,
        status: statusValue,
        page: pageValue,
        limit: 10,
      });
      setMerchants(res.data.items || []);
      setPagination(res.data.pagination || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMerchants(search, statusFilter, 1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, statusFilter, loadMerchants]);

  const openAddModal = () => {
    setEditingMerchant(null);
    setError('');
    setFormOpen(true);
  };

  const openEditModal = (merchant) => {
    setEditingMerchant(merchant);
    setError('');
    setFormOpen(true);
  };

  const handleSaveMerchant = async (payload) => {
    if (editingMerchant) {
      await updateAdminMerchant(editingMerchant.id, payload);
      showToast('Merchant updated successfully.');
    } else {
      await createAdminMerchant(payload);
      showToast('Merchant added successfully.');
    }
    setFormOpen(false);
    await loadMerchants(search, statusFilter, editingMerchant ? pagination.page : 1);
  };

  const handleConfirmBlockToggle = async () => {
    if (!confirmTarget) return;
    const nextStatus = confirmTarget.status === 'active' ? 'blocked' : 'active';
    setActionLoading(true);
    try {
      await updateAdminMerchantStatus(confirmTarget.id, nextStatus);
      setConfirmTarget(null);
      await loadMerchants(search, statusFilter, pagination.page);
      showToast(
        nextStatus === 'blocked'
          ? 'Merchant blocked successfully.'
          : 'Merchant unblocked successfully.'
      );
    } catch (err) {
      setError(err.message);
      setConfirmTarget(null);
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    setError('');
    try {
      await deleteAdminMerchant(deleteTarget.id);
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      await loadMerchants(search, statusFilter, pagination.page);
      showToast(`Merchant "${deletedName}" deleted.`);
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminLayout
      title="Merchant"
      subtitle="View, add, edit, delete merchants and manage account access"
      actions={
        <Button
          variant="primary"
          size="sm"
          onClick={openAddModal}
          className="!rounded-xl !font-medium"
          icon={<Plus className="h-4 w-4" />}
        >
          Add Merchant
        </Button>
      }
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
              placeholder="Search by name, mobile, email, area..."
              className="w-full rounded-xl border border-gray-300 bg-white py-2 pl-10 pr-3.5 text-sm font-normal text-[#111111] placeholder:text-gray-400 focus:border-[#FFB900] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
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

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFB900] px-3 py-2 text-xs font-medium text-[#111111] sm:hidden"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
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

        {/* Merchants Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
          {loading ? (
            <div className="p-8">
              <Loader label="Loading merchants..." />
            </div>
          ) : merchants.length === 0 ? (
            <div className="p-8 text-center text-sm font-normal text-gray-500">
              No merchants matched your search or filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-gray-100 bg-[#F5F5F5]/70 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Merchant</th>
                    <th className="px-4 py-3.5">Mobile</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5 text-center">Tempos</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {merchants.map((merchant) => {
                    const isBlocked = merchant.status === 'blocked';
                    return (
                      <tr key={merchant.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-3.5">
                          <Link
                            to={`/admin/merchants/${merchant.id}`}
                            className="font-medium text-[#111111] hover:underline"
                          >
                            {merchant.name}
                          </Link>
                          <p className="text-xs font-normal text-gray-500">
                            {merchant.email || 'No email'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-normal text-gray-700">
                          {merchant.mobile_number}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-normal text-gray-600">
                          {[merchant.area, merchant.city].filter(Boolean).join(', ') || '—'}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span className="inline-flex min-w-8 items-center justify-center rounded-lg bg-[#F5F5F5] px-2.5 py-1 text-xs font-medium text-[#111111]">
                            {merchant.tempo_count}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={merchant.status} />
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/admin/merchants/${merchant.id}`}
                              title="View Merchant"
                              aria-label={`View ${merchant.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#111111] transition-colors hover:bg-gray-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditModal(merchant)}
                              title="Edit Merchant"
                              aria-label={`Edit ${merchant.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#111111] transition-colors hover:bg-gray-50"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmTarget(merchant)}
                              title={isBlocked ? 'Unblock Merchant' : 'Block Merchant'}
                              aria-label={`${isBlocked ? 'Unblock' : 'Block'} ${merchant.name}`}
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                                isBlocked
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                              }`}
                            >
                              {isBlocked ? (
                                <ShieldCheck className="h-3.5 w-3.5" />
                              ) : (
                                <ShieldBan className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(merchant)}
                              title="Delete Merchant"
                              aria-label={`Delete ${merchant.name}`}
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
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} merchants)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => loadMerchants(search, statusFilter, pagination.page - 1)}
                  className="rounded-lg border border-gray-200 px-3 py-1 font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => loadMerchants(search, statusFilter, pagination.page + 1)}
                  className="rounded-lg border border-gray-200 px-3 py-1 font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Merchant Modal */}
      <MerchantFormModal
        open={formOpen}
        merchant={editingMerchant}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSaveMerchant}
      />

      {/* Block / Unblock Confirmation Modal */}
      <AdminModal
        open={Boolean(confirmTarget)}
        onClose={() => !actionLoading && setConfirmTarget(null)}
        title={
          confirmTarget?.status === 'active'
            ? `Block ${confirmTarget?.name}?`
            : `Unblock ${confirmTarget?.name}?`
        }
        subtitle={
          confirmTarget?.status === 'active'
            ? 'Blocking this merchant will immediately hide all their tempos from customers.'
            : 'Unblocking will restore visibility of this merchant’s active tempos to customers.'
        }
        maxWidth="max-w-md"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => setConfirmTarget(null)}
            disabled={actionLoading}
            className="!font-medium"
          >
            Cancel
          </Button>
          <Button
            variant={confirmTarget?.status === 'active' ? 'secondary' : 'primary'}
            className={`!font-medium ${
              confirmTarget?.status === 'active'
                ? '!bg-red-600 hover:!bg-red-700 !text-white'
                : ''
            }`}
            onClick={handleConfirmBlockToggle}
            disabled={actionLoading}
          >
            {actionLoading
              ? 'Updating...'
              : confirmTarget?.status === 'active'
              ? 'Yes, Block Merchant'
              : 'Yes, Unblock Merchant'}
          </Button>
        </div>
      </AdminModal>

      {/* Delete Merchant Confirmation Modal */}
      <AdminModal
        open={Boolean(deleteTarget)}
        onClose={() => !actionLoading && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name}"?`}
        subtitle={
          deleteTarget?.tempo_count > 0
            ? `This merchant has ${deleteTarget.tempo_count} listed tempo(s). Deleting this merchant will permanently remove the merchant and all their tempos and reviews.`
            : 'Are you sure you want to delete this merchant permanently?'
        }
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
