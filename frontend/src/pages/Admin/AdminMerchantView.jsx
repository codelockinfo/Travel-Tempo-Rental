import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit3,
  Eye,
  Mail,
  MapPin,
  Phone,
  Plus,
  Power,
  ShieldBan,
  ShieldCheck,
  Star,
  Trash2,
  Truck,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminModal } from '../../components/admin/AdminModal';
import { MerchantFormModal } from '../../components/admin/MerchantFormModal';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { TempoFormModal } from '../../components/admin/TempoFormModal';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import {
  createAdminMerchantTempo,
  deleteAdminMerchant,
  deleteAdminTempo,
  fetchAdminMerchantById,
  updateAdminMerchant,
  updateAdminMerchantStatus,
  updateAdminTempo,
  updateAdminTempoStatus,
} from '../../services/adminService';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

function parseTempoPhotos(raw) {
  let list = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  }
  return list
    .filter((p) => typeof p === 'string' && p.trim())
    .map((p) => (p.startsWith('/uploads/') ? `${BACKEND_ORIGIN}${p}` : p));
}

export function AdminMerchantView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshVehicleTypes } = useAppContext();
  const [merchant, setMerchant] = useState(null);
  const [tempos, setTempos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [viewTempo, setViewTempo] = useState(null);
  const [tempoFormOpen, setTempoFormOpen] = useState(false);
  const [editingTempo, setEditingTempo] = useState(null);
  const [deleteTempoTarget, setDeleteTempoTarget] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmBlockOpen, setConfirmBlockOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadMerchant = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminMerchantById(id);
      setMerchant(res.data.merchant);
      setTempos(res.data.tempos || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadMerchant();
    refreshVehicleTypes();
  }, [loadMerchant, refreshVehicleTypes]);

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 4000);
  };

  const handleSaveMerchant = async (payload) => {
    if (!merchant) return;
    const res = await updateAdminMerchant(merchant.id, payload);
    setMerchant(res.data.merchant);
    setTempos(res.data.tempos || []);
    setEditOpen(false);
    showToast(res.message || 'Merchant updated successfully.');
  };

  const handleDeleteMerchant = async () => {
    if (!merchant) return;
    setSubmitting(true);
    setError('');
    try {
      await deleteAdminMerchant(merchant.id);
      navigate(ROUTES.ADMIN_MERCHANTS, { replace: true });
    } catch (err) {
      setError(err.message);
      setConfirmDeleteOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const openAddTempoModal = () => {
    setEditingTempo(null);
    setTempoFormOpen(true);
  };

  const openEditTempoModal = (tempo) => {
    setEditingTempo(tempo);
    setTempoFormOpen(true);
  };

  const handleSaveTempo = async (payload) => {
    if (!merchant) return;
    if (editingTempo) {
      const res = await updateAdminTempo(editingTempo.id, payload);
      setTempos(res.data.tempos || []);
      showToast(res.message || 'Tempo updated successfully.');
    } else {
      const res = await createAdminMerchantTempo(merchant.id, payload);
      setTempos(res.data.tempos || []);
      showToast(res.message || 'Tempo added successfully.');
    }
    setTempoFormOpen(false);
    await refreshVehicleTypes();
  };

  const handleToggleTempoStatus = async (tempo) => {
    const nextStatus = tempo.status === 'active' ? 'inactive' : 'active';
    setSubmitting(true);
    setError('');
    try {
      const res = await updateAdminTempoStatus(tempo.id, nextStatus);
      setTempos(res.data.tempos || []);
      showToast(res.message || `Tempo marked as ${nextStatus}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDeleteTempo = async () => {
    if (!deleteTempoTarget) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await deleteAdminTempo(deleteTempoTarget.id);
      setTempos(res.data.tempos || []);
      const deletedName = deleteTempoTarget.vehicle_name;
      setDeleteTempoTarget(null);
      showToast(`Tempo "${deletedName}" deleted.`);
    } catch (err) {
      setError(err.message);
      setDeleteTempoTarget(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleMerchantStatus = async () => {
    if (!merchant) return;
    const nextStatus = merchant.status === 'active' ? 'blocked' : 'active';
    setSubmitting(true);
    setError('');
    try {
      const res = await updateAdminMerchantStatus(merchant.id, nextStatus);
      setMerchant(res.data.merchant);
      setTempos(res.data.tempos || []);
      setConfirmBlockOpen(false);
      showToast(res.message);
    } catch (err) {
      setError(err.message);
      setConfirmBlockOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout
      title={merchant ? merchant.name : 'Merchant Details'}
      subtitle="View merchant profile and listed tempos"
      actions={
        <Link
          to={ROUTES.ADMIN_MERCHANTS}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-[#111111] hover:bg-gray-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Merchants
        </Link>
      }
    >
      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8">
          <Loader label="Loading merchant details..." />
        </div>
      ) : !merchant ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error || 'Merchant not found.'}
        </div>
      ) : (
        <div className="space-y-5">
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

          {merchant.status === 'blocked' && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
              This merchant is currently blocked. All tempos listed under this merchant are hidden from customer listings.
            </div>
          )}

          {/* Merchant Profile Card (View + Block/Unblock only) */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-semibold text-[#111111]">{merchant.name}</h2>
                  <StatusBadge status={merchant.status} />
                </div>
                <p className="mt-1 text-xs font-normal text-gray-500">
                  Merchant ID #{merchant.id} · {tempos.length} {tempos.length === 1 ? 'Tempo' : 'Tempos'} listed
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  disabled={submitting}
                  onClick={() => setEditOpen(true)}
                  icon={<Edit3 className="h-3.5 w-3.5" />}
                  className="!rounded-xl !py-2 !text-xs !font-medium"
                >
                  Edit
                </Button>
                <Button
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => setConfirmBlockOpen(true)}
                  icon={
                    merchant.status === 'active' ? (
                      <ShieldBan className="h-3.5 w-3.5" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5" />
                    )
                  }
                  className={`!rounded-xl !py-2 !text-xs !font-medium ${
                    merchant.status === 'active'
                      ? '!bg-amber-500 hover:!bg-amber-600 !text-white'
                      : '!bg-emerald-600 hover:!bg-emerald-700 !text-white'
                  }`}
                >
                  {merchant.status === 'active' ? 'Block Merchant' : 'Unblock Merchant'}
                </Button>
                <Button
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => setConfirmDeleteOpen(true)}
                  icon={<Trash2 className="h-3.5 w-3.5" />}
                  className="!rounded-xl !bg-red-600 !py-2 !text-xs !font-medium !text-white hover:!bg-red-700"
                >
                  Delete
                </Button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 text-xs sm:grid-cols-3">
              <div className="flex items-start gap-2.5 rounded-xl bg-[#F5F5F5] p-3.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#FFB900]" />
                <div>
                  <p className="font-normal text-gray-500">Mobile Number</p>
                  <p className="mt-0.5 font-medium text-[#111111]">{merchant.mobile_number}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl bg-[#F5F5F5] p-3.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#FFB900]" />
                <div className="min-w-0">
                  <p className="font-normal text-gray-500">Email</p>
                  <p className="mt-0.5 truncate font-medium text-[#111111]">
                    {merchant.email || 'Not provided'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl bg-[#F5F5F5] p-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFB900]" />
                <div>
                  <p className="font-normal text-gray-500">Location</p>
                  <p className="mt-0.5 font-medium text-[#111111]">
                    {[merchant.area, merchant.city].filter(Boolean).join(', ') || '—'}
                  </p>
                  {merchant.address && (
                    <p className="mt-0.5 text-[11px] font-normal text-gray-500">{merchant.address}</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Merchant Tempos List */}
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  Tempos / Vehicles ({tempos.length})
                </h3>
                <p className="text-xs font-normal text-gray-500">
                  Add, edit, activate/deactivate, or delete vehicles for this merchant
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={openAddTempoModal}
                className="!rounded-xl !font-medium"
                icon={<Plus className="h-4 w-4" />}
              >
                Add Tempo
              </Button>
            </div>

            {tempos.length === 0 ? (
              <div className="p-8 text-center text-sm font-normal text-gray-500">
                This merchant has not listed any tempos yet. Click &ldquo;Add Tempo&rdquo; to add one.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="border-b border-gray-100 bg-[#F5F5F5]/70 text-xs font-medium uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">Vehicle</th>
                      <th className="px-4 py-3.5">Capacity</th>
                      <th className="px-4 py-3.5">Location</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tempos.map((tempo) => {
                      const isActive = tempo.status === 'active';
                      const photos = parseTempoPhotos(tempo.vehicle_photos);
                      return (
                        <tr key={tempo.id} className="hover:bg-gray-50/70">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              {photos[0] ? (
                                <img
                                  src={photos[0]}
                                  alt={tempo.vehicle_name}
                                  className="h-10 w-10 shrink-0 rounded-xl border border-gray-200 object-cover"
                                />
                              ) : (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFB900]/20 text-[#111111]">
                                  <Truck className="h-5 w-5" />
                                </div>
                              )}
                              <div>
                                <p className="font-medium text-[#111111]">{tempo.vehicle_name}</p>
                                <p className="flex items-center gap-1 text-xs font-normal text-gray-500">
                                  <Star className="h-3 w-3 text-[#FFB900]" />
                                  {tempo.avg_rating ? `${tempo.avg_rating} (${tempo.review_count})` : 'No reviews'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs font-medium text-gray-700">
                            {tempo.vehicle_capacity}
                          </td>
                          <td className="px-4 py-3.5 text-xs font-normal text-gray-600">
                            {[tempo.area, tempo.city].filter(Boolean).join(', ') || tempo.address || '—'}
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge status={tempo.status} />
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewTempo(tempo)}
                                title="View Tempo"
                                aria-label={`View ${tempo.vehicle_name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#111111] transition-colors hover:bg-gray-50"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditTempoModal(tempo)}
                                title="Edit Tempo"
                                aria-label={`Edit ${tempo.vehicle_name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#111111] transition-colors hover:bg-gray-50"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleToggleTempoStatus(tempo)}
                                title={isActive ? 'Deactivate Tempo' : 'Activate Tempo'}
                                aria-label={`${isActive ? 'Deactivate' : 'Activate'} ${tempo.vehicle_name}`}
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                                  isActive
                                    ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                }`}
                              >
                                <Power className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTempoTarget(tempo)}
                                title="Delete Tempo"
                                aria-label={`Delete ${tempo.vehicle_name}`}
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
          </section>
        </div>
      )}

      {/* Block / Unblock Confirmation Modal */}
      <AdminModal
        open={confirmBlockOpen}
        onClose={() => !submitting && setConfirmBlockOpen(false)}
        title={
          merchant?.status === 'active'
            ? `Block ${merchant?.name}?`
            : `Unblock ${merchant?.name}?`
        }
        subtitle={
          merchant?.status === 'active'
            ? 'Blocking this merchant will immediately hide all their tempos from customers.'
            : 'Unblocking will restore visibility of this merchant’s active tempos to customers.'
        }
        maxWidth="max-w-md"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => setConfirmBlockOpen(false)}
            disabled={submitting}
            className="!font-medium"
          >
            Cancel
          </Button>
          <Button
            variant={merchant?.status === 'active' ? 'secondary' : 'primary'}
            className={`!font-medium ${
              merchant?.status === 'active'
                ? '!bg-red-600 hover:!bg-red-700 !text-white'
                : ''
            }`}
            onClick={handleToggleMerchantStatus}
            disabled={submitting}
          >
            {submitting
              ? 'Updating...'
              : merchant?.status === 'active'
              ? 'Yes, Block Merchant'
              : 'Yes, Unblock Merchant'}
          </Button>
        </div>
      </AdminModal>

      {/* Edit Merchant Modal */}
      <MerchantFormModal
        open={editOpen}
        merchant={merchant}
        onClose={() => setEditOpen(false)}
        onSubmit={handleSaveMerchant}
      />

      {/* Delete Merchant Confirmation Modal */}
      <AdminModal
        open={confirmDeleteOpen}
        onClose={() => !submitting && setConfirmDeleteOpen(false)}
        title={`Delete "${merchant?.name}"?`}
        subtitle={
          tempos.length > 0
            ? `This merchant has ${tempos.length} listed tempo(s). Deleting this merchant will permanently remove the merchant and all their tempos and reviews.`
            : 'Are you sure you want to delete this merchant permanently?'
        }
        maxWidth="max-w-md"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => setConfirmDeleteOpen(false)}
            disabled={submitting}
            className="!rounded-xl !font-medium"
          >
            Cancel
          </Button>
          <Button
            variant="secondary"
            className="!rounded-xl !bg-red-600 !font-medium !text-white hover:!bg-red-700"
            onClick={handleDeleteMerchant}
            disabled={submitting}
          >
            {submitting ? 'Deleting...' : 'Yes, Delete'}
          </Button>
        </div>
      </AdminModal>

      {/* Add / Edit Tempo Modal */}
      <TempoFormModal
        open={tempoFormOpen}
        merchant={merchant}
        tempo={editingTempo}
        onClose={() => setTempoFormOpen(false)}
        onSubmit={handleSaveTempo}
      />

      {/* Delete Tempo Confirmation Modal */}
      <AdminModal
        open={Boolean(deleteTempoTarget)}
        onClose={() => !submitting && setDeleteTempoTarget(null)}
        title={`Delete "${deleteTempoTarget?.vehicle_name}"?`}
        subtitle="Are you sure you want to delete this tempo and all its customer reviews permanently?"
        maxWidth="max-w-md"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => setDeleteTempoTarget(null)}
            disabled={submitting}
            className="!rounded-xl !font-medium"
          >
            Cancel
          </Button>
          <Button
            variant="secondary"
            className="!rounded-xl !bg-red-600 !font-medium !text-white hover:!bg-red-700"
            onClick={handleConfirmDeleteTempo}
            disabled={submitting}
          >
            {submitting ? 'Deleting...' : 'Yes, Delete'}
          </Button>
        </div>
      </AdminModal>

      {/* View Tempo Modal (Read-only) */}
      <AdminModal
        open={Boolean(viewTempo)}
        onClose={() => setViewTempo(null)}
        title={viewTempo?.vehicle_name || 'Tempo Details'}
        subtitle={viewTempo?.vehicle_capacity || ''}
      >
        {viewTempo && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-[#F5F5F5] px-4 py-3">
              <span className="font-medium text-gray-600">Current Status</span>
              <StatusBadge status={viewTempo.status} />
            </div>
            {parseTempoPhotos(viewTempo.vehicle_photos).length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {parseTempoPhotos(viewTempo.vehicle_photos).map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`${viewTempo.vehicle_name} ${idx + 1}`}
                    className="aspect-[4/3] w-full rounded-xl border border-gray-200 object-cover"
                  />
                ))}
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Vehicle Type</p>
                <p className="mt-0.5 font-medium text-[#111111]">{viewTempo.vehicle_name}</p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Capacity</p>
                <p className="mt-0.5 font-medium text-[#111111]">{viewTempo.vehicle_capacity}</p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3 sm:col-span-2">
                <p className="font-normal text-gray-500">Location</p>
                <p className="mt-0.5 font-medium text-[#111111]">
                  {[viewTempo.area, viewTempo.city].filter(Boolean).join(', ') || '—'}
                </p>
              </div>
            </div>
            {viewTempo.address && (
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Address</p>
                <p className="mt-0.5 font-normal text-[#111111]">{viewTempo.address}</p>
              </div>
            )}
            <div className="rounded-xl border border-gray-100 p-3">
              <p className="font-normal text-gray-500">Description</p>
              <p className="mt-0.5 font-normal leading-relaxed text-[#111111]">
                {viewTempo.description || 'No description provided.'}
              </p>
            </div>
            <div className="flex justify-end pt-1">
              <Button variant="outline" onClick={() => setViewTempo(null)} className="!font-medium">
                Close
              </Button>
            </div>
          </div>
        )}
      </AdminModal>
    </AdminLayout>
  );
}
