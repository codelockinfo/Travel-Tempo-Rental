import { useCallback, useEffect, useRef, useState } from 'react';
import { Edit3, Eye, ImagePlus, Plus, Power, Search, Tags, Trash2, X } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminModal } from '../../components/admin/AdminModal';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { Button } from '../../components/common/Button';
import { InputField } from '../../components/forms/InputField';
import { Loader } from '../../components/common/Loader';
import { APP_CONFIG } from '../../constants/appConfig';
import {
  createAdminVehicleType,
  deleteAdminVehicleType,
  fetchAdminVehicleTypes,
  updateAdminVehicleType,
  updateAdminVehicleTypeStatus,
} from '../../services/adminService';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const PAGE_SIZE = 10;

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const EMPTY_FORM = {
  name: '',
  slug: '',
  default_capacity: '',
  description: '',
  image: null,
  sort_order: '0',
  status: 'active',
};

function makeVehicleSlug(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function resolveImageUrl(val) {
  if (!val) return null;
  if (val.startsWith('data:') || val.startsWith('http')) return val;
  if (val.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${val}`;
  return val;
}

export function AdminVehicleTypes() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const fileInputRef = useRef(null);

  const loadVehicleTypes = useCallback(async (searchValue, statusValue) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminVehicleTypes({
        search: searchValue,
        status: statusValue,
      });
      setItems(res.data?.vehicleTypes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    const timer = setTimeout(() => {
      loadVehicleTypes(search, statusFilter);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, statusFilter, loadVehicleTypes]);

  const totalPages = Math.max(Math.ceil(items.length / PAGE_SIZE), 1);
  const safePage = Math.min(page, totalPages);
  const paginatedItems = items.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const updateFormField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'name' && !editingItem) {
        next.slug = makeVehicleSlug(value);
      }
      return next;
    });
    if (formErrors[key]) {
      setFormErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      ...EMPTY_FORM,
      sort_order: String(items.length + 1),
    });
    setFormErrors({});
    setError('');
    setFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name || '',
      slug: item.slug || makeVehicleSlug(item.name || ''),
      default_capacity: item.default_capacity || '',
      description: item.description || '',
      image: item.image || null,
      sort_order: String(item.sort_order ?? 0),
      status: item.status || 'active',
    });
    setFormErrors({});
    setError('');
    setFormOpen(true);
  };

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setFormErrors((prev) => ({
        ...prev,
        image: 'Please select a valid image (PNG, JPG, WEBP, or SVG).',
      }));
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setFormErrors((prev) => ({
        ...prev,
        image: 'Image size must be 5 MB or smaller.',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateFormField('image', String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    const nextErrors = {};
    const cleanName = form.name.trim();

    if (!cleanName) {
      nextErrors.name = 'Vehicle type name is required.';
    } else if (cleanName.length < 2) {
      nextErrors.name = 'Vehicle type name must be at least 2 characters.';
    } else if (cleanName.length > 80) {
      nextErrors.name = 'Vehicle type name must not exceed 80 characters.';
    } else {
      const duplicate = items.some(
        (it) =>
          it.name.toLowerCase() === cleanName.toLowerCase() &&
          (!editingItem || it.id !== editingItem.id)
      );
      if (duplicate) {
        nextErrors.name = 'A vehicle type with this name already exists.';
      }
    }

    const cleanSlug = makeVehicleSlug(form.slug || cleanName);
    if (!cleanSlug) {
      nextErrors.slug = 'SEO slug is required.';
    } else if (!/^[a-z0-9-]+$/.test(cleanSlug)) {
      nextErrors.slug = 'Slug may only contain lowercase letters, numbers, and hyphens.';
    } else {
      const dupSlug = items.some(
        (it) =>
          (it.slug || '').toLowerCase() === cleanSlug &&
          (!editingItem || it.id !== editingItem.id)
      );
      if (dupSlug) {
        nextErrors.slug = 'A vehicle type with this SEO slug already exists.';
      }
    }

    if (form.default_capacity.trim().length > 50) {
      nextErrors.default_capacity = 'Default capacity must not exceed 50 characters.';
    }

    if (form.description.trim().length > 500) {
      nextErrors.description = 'Description must not exceed 500 characters.';
    }

    const orderNum = Number(form.sort_order);
    if (form.sort_order === '' || !Number.isInteger(orderNum) || orderNum < 0) {
      nextErrors.sort_order = 'Sort order must be a whole number (0 or greater).';
    }

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setError('');
    try {
      const payload = {
        name: form.name.trim(),
        slug: makeVehicleSlug(form.slug || form.name),
        default_capacity: form.default_capacity.trim() || null,
        description: form.description.trim() || null,
        image: form.image || null,
        sort_order: Number(form.sort_order) || 0,
        status: form.status,
      };

      if (editingItem) {
        await updateAdminVehicleType(editingItem.id, payload);
        showToast('Vehicle type updated successfully.');
      } else {
        await createAdminVehicleType(payload);
        showToast('Vehicle type added. Merchants can now select it in Add Your Tempo.');
      }
      setFormOpen(false);
      await loadVehicleTypes(search, statusFilter);
    } catch (err) {
      setFormErrors((prev) => ({ ...prev, submit: err.message }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'active' ? 'inactive' : 'active';
    setSubmitting(true);
    setError('');
    try {
      await updateAdminVehicleTypeStatus(item.id, nextStatus);
      await loadVehicleTypes(search, statusFilter);
      showToast(`"${item.name}" marked as ${nextStatus}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    setError('');
    try {
      await deleteAdminVehicleType(deleteTarget.id);
      setDeleteTarget(null);
      await loadVehicleTypes(search, statusFilter);
      showToast(`"${deleteTarget.name}" deleted.`);
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setSubmitting(false);
    }
  };

  const modalImagePreview = resolveImageUrl(form.image);

  return (
    <AdminLayout
      title="Vehicle Types"
      subtitle="Manage tempo types shown in merchant Add Your Tempo dropdown & filters"
      actions={
        <Button
          variant="primary"
          size="sm"
          onClick={openAddModal}
          className="!rounded-xl !font-medium"
          icon={<Plus className="h-4 w-4" />}
        >
          Add Vehicle Type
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
              placeholder="Search vehicle type, capacity, or description..."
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

        {/* Vehicle Types Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
          {loading ? (
            <div className="p-8">
              <Loader label="Loading vehicle types..." />
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center text-sm font-normal text-gray-500">
              No vehicle types found. Click &ldquo;Add Vehicle Type&rdquo; to create one.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-gray-100 bg-[#F5F5F5]/70 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Vehicle Type</th>
                    <th className="px-4 py-3.5">Default Capacity</th>
                    <th className="px-4 py-3.5">Description</th>
                    <th className="px-4 py-3.5 text-center">Order</th>
                    <th className="px-4 py-3.5 text-center">Listed Tempos</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedItems.map((item) => {
                    const isActive = item.status === 'active';
                    const rowImage = resolveImageUrl(item.image);
                    return (
                      <tr key={item.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            {rowImage ? (
                              <img
                                src={rowImage}
                                alt={item.name}
                                className="h-10 w-10 shrink-0 rounded-xl border border-gray-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFB900]/20 text-[#111111]">
                                <Tags className="h-4 w-4" />
                              </div>
                            )}
                            <div>
                              <span className="block font-medium text-[#111111]">{item.name}</span>
                              {item.slug && (
                                <span className="font-mono text-[11px] text-gray-400">/{item.slug}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-normal text-gray-600">
                          {item.default_capacity || '—'}
                        </td>
                        <td className="max-w-xs px-4 py-3.5 text-xs font-normal text-gray-500">
                          <p className="line-clamp-2">{item.description || '—'}</p>
                        </td>
                        <td className="px-4 py-3.5 text-center text-xs font-normal text-gray-600">
                          {item.sort_order}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span className="inline-flex min-w-8 items-center justify-center rounded-lg bg-[#F5F5F5] px-2.5 py-1 text-xs font-medium text-[#111111]">
                            {item.vehicle_count}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewItem(item)}
                              title="View Vehicle Type"
                              aria-label={`View ${item.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#111111] transition-colors hover:bg-gray-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              title="Edit Vehicle Type"
                              aria-label={`Edit ${item.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#111111] transition-colors hover:bg-gray-50"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => handleToggleStatus(item)}
                              title={isActive ? 'Deactivate Vehicle Type' : 'Activate Vehicle Type'}
                              aria-label={`${isActive ? 'Deactivate' : 'Activate'} ${item.name}`}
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
                              onClick={() => setDeleteTarget(item)}
                              title="Delete Vehicle Type"
                              aria-label={`Delete ${item.name}`}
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

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-xs text-gray-600">
              <span>
                Page {safePage} of {totalPages} ({items.length} vehicle types)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  className="rounded-lg border border-gray-200 px-3 py-1 font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  className="rounded-lg border border-gray-200 px-3 py-1 font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      <AdminModal
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        title={editingItem ? 'Edit Vehicle Type' : 'Add Vehicle Type'}
        subtitle="Active vehicle types automatically appear in the Merchant Add Your Tempo dropdown."
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} noValidate className="space-y-3.5">
          {formErrors.submit && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {formErrors.submit}
            </div>
          )}

          {/* Image Upload */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#111111]">
              Vehicle Type Image (Optional)
            </label>
            <div
              className={`relative flex h-28 items-center justify-center overflow-hidden rounded-xl border border-dashed bg-[#FAFAFA] p-2.5 transition ${
                formErrors.image
                  ? 'border-red-400 bg-red-50/40'
                  : 'border-gray-300 hover:border-[#FFB900]'
              }`}
            >
              {modalImagePreview ? (
                <>
                  <img
                    src={modalImagePreview}
                    alt="Vehicle type preview"
                    className="max-h-full max-w-full rounded-lg object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => updateFormField('image', null)}
                    title="Remove image"
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-white hover:bg-red-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-2 right-2 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#111111] shadow-xs hover:bg-white"
                  >
                    Change
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center gap-1 text-xs font-normal text-gray-500 hover:text-[#111111]"
                >
                  <ImagePlus className="h-5 w-5 text-gray-400" />
                  <span>Click to upload image (PNG, JPG, WEBP, max 5 MB)</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleImagePick}
                className="hidden"
              />
            </div>
            {formErrors.image && <p className="text-xs text-red-600">{formErrors.image}</p>}
          </div>

          <InputField
            id="vt-name"
            label="Vehicle Type Name *"
            placeholder="e.g. Bolero Pickup, Eeco, 20 Ft"
            value={form.name}
            onChange={(e) => updateFormField('name', e.target.value)}
            error={formErrors.name}
            maxLength={80}
          />

          <InputField
            id="vt-slug"
            label="SEO Slug *"
            placeholder="e.g. tempo-traveller"
            value={form.slug}
            onChange={(e) => updateFormField('slug', makeVehicleSlug(e.target.value))}
            error={formErrors.slug}
            maxLength={120}
          />

          <InputField
            id="vt-capacity"
            label="Default Capacity (Optional)"
            placeholder="e.g. 1000 Kg or 17 Seater"
            value={form.default_capacity}
            onChange={(e) => updateFormField('default_capacity', e.target.value)}
            error={formErrors.default_capacity}
            maxLength={50}
          />

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="vt-description" className="block text-xs font-semibold text-[#111111]">
                Description (Optional)
              </label>
              <span className="text-[11px] text-gray-400">
                {form.description.length}/500
              </span>
            </div>
            <textarea
              id="vt-description"
              rows={3}
              maxLength={500}
              placeholder="Short description about use case, size, or load capacity..."
              value={form.description}
              onChange={(e) => updateFormField('description', e.target.value)}
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-gray-400 focus:outline-none ${
                formErrors.description
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-gray-300 focus:border-[#FFB900]'
              }`}
            />
            {formErrors.description && (
              <p className="text-xs text-red-600">{formErrors.description}</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <InputField
              id="vt-order"
              type="number"
              min={0}
              step={1}
              label="Sort Order *"
              value={form.sort_order}
              onChange={(e) => updateFormField('sort_order', e.target.value)}
              error={formErrors.sort_order}
            />
            <div className="space-y-1">
              <label htmlFor="vt-status" className="block text-xs font-semibold text-[#111111]">
                Status
              </label>
              <select
                id="vt-status"
                value={form.status}
                onChange={(e) => updateFormField('status', e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#FFB900] focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setFormOpen(false)}
              disabled={submitting}
              className="!rounded-xl !font-medium"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="!rounded-xl !font-medium"
            >
              {submitting ? 'Saving...' : editingItem ? 'Save Changes' : 'Add Vehicle Type'}
            </Button>
          </div>
        </form>
      </AdminModal>

      {/* View Vehicle Type Modal (Read-only) */}
      <AdminModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={viewItem?.name || 'Vehicle Type Details'}
        subtitle={viewItem?.default_capacity || 'Vehicle Type'}
        maxWidth="max-w-md"
      >
        {viewItem && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-[#F5F5F5] px-4 py-3">
              <span className="font-medium text-gray-600">Current Status</span>
              <StatusBadge status={viewItem.status} />
            </div>

            {resolveImageUrl(viewItem.image) && (
              <div className="flex justify-center rounded-xl border border-gray-100 bg-[#FAFAFA] p-3">
                <img
                  src={resolveImageUrl(viewItem.image)}
                  alt={viewItem.name}
                  className="max-h-36 rounded-lg object-contain"
                />
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Default Capacity</p>
                <p className="mt-0.5 font-medium text-[#111111]">
                  {viewItem.default_capacity || '—'}
                </p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3">
                <p className="font-normal text-gray-500">Sort Order</p>
                <p className="mt-0.5 font-medium text-[#111111]">{viewItem.sort_order}</p>
              </div>
              <div className="rounded-xl border border-gray-100 p-3 sm:col-span-2">
                <p className="font-normal text-gray-500">Listed Tempos</p>
                <p className="mt-0.5 font-medium text-[#111111]">{viewItem.vehicle_count}</p>
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 p-3">
              <p className="font-normal text-gray-500">Description</p>
              <p className="mt-0.5 font-normal leading-relaxed text-[#111111]">
                {viewItem.description || 'No description provided.'}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => setViewItem(null)} className="!rounded-xl !font-medium">
                Close
              </Button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Delete Confirmation Modal */}
      <AdminModal
        open={Boolean(deleteTarget)}
        onClose={() => !submitting && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name}"?`}
        subtitle={
          deleteTarget?.vehicle_count > 0
            ? `${deleteTarget.vehicle_count} listed tempo(s) currently use this type. Their existing text label will remain, or you can Deactivate it instead.`
            : 'Are you sure you want to delete this vehicle type?'
        }
        maxWidth="max-w-md"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={submitting}
            className="!rounded-xl !font-medium"
          >
            Cancel
          </Button>
          <Button
            variant="secondary"
            className="!rounded-xl !bg-red-600 !font-medium !text-white hover:!bg-red-700"
            onClick={handleDelete}
            disabled={submitting}
          >
            {submitting ? 'Deleting...' : 'Yes, Delete'}
          </Button>
        </div>
      </AdminModal>
    </AdminLayout>
  );
}
