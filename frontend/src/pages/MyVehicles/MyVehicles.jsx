import { useState } from 'react';
import { LayoutGrid, Lock, MapPin, Package, Pencil, Plus, Square, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { MyVehiclesSkeleton } from '../../components/common/Skeletons';
import { VehicleForm } from '../../components/forms/VehicleForm';
import { PageContainer } from '../../components/layout/PageContainer';
import { useAppContext } from '../../context/AppContext';
import { localizeDynamicText, translateVehicleType } from '../../i18n/i18n';

export function MyVehicles() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const {
    merchant,
    myVehicles,
    vehiclesLoading,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    toggleVehicleStatus,
    setIsAuthPopupOpen,
  } = useAppContext();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addError, setAddError] = useState('');
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [deletingVehicle, setDeletingVehicle] = useState(null);
  const [mobileCols, setMobileCols] = useState(() => {
    try {
      return Number(localStorage.getItem('my_vehicles_grid_cols')) === 2 ? 2 : 1;
    } catch {
      return 1;
    }
  });

  const handleMobileColsChange = (cols) => {
    setMobileCols(cols);
    try {
      localStorage.setItem('my_vehicles_grid_cols', String(cols));
    } catch {
      // ignore storage failure
    }
  };

  const handleOpenAddModal = () => {
    if (!merchant) {
      setIsAuthPopupOpen(true);
      return;
    }
    setAddError('');
    setAddModalOpen(true);
  };

  const handleAddSubmit = async (formData) => {
    setAddError('');
    setAddSubmitting(true);
    try {
      await addVehicle(formData);
      setAddModalOpen(false);
    } catch (err) {
      setAddError(err.message || 'Failed to add vehicle. Please try again.');
    } finally {
      setAddSubmitting(false);
    }
  };

  const handleEditSubmit = async (updatedData) => {
    await updateVehicle(editingVehicle.id, {
      ...updatedData,
      vehicleName: updatedData.vehicleType,
    });
    setEditingVehicle(null);
  };

  const handleConfirmDelete = async () => {
    if (deletingVehicle) {
      await deleteVehicle(deletingVehicle.id);
      setDeletingVehicle(null);
    }
  };

  return (
    <PageContainer title={t('myVehicles.pageTitle')}>
      <Breadcrumb items={[{ label: t('myVehicles.pageTitle') }]} />

      {!merchant ? (
        <EmptyState
          icon={<Lock size={22} />}
          title={t('myVehicles.loginRequiredTitle')}
          description={t('myVehicles.loginRequiredDesc')}
          action={
            <Button variant="primary" size="md" onClick={() => setIsAuthPopupOpen(true)}>
              {t('myVehicles.loginBtn')}
            </Button>
          }
        />
      ) : vehiclesLoading && myVehicles.length === 0 ? (
        <MyVehiclesSkeleton />
      ) : myVehicles.length === 0 ? (
        <EmptyState
          title={t('myVehicles.emptyTitle')}
          description={t('myVehicles.emptyDesc')}
          action={
            <Button
              variant="primary"
              size="md"
              icon={<Plus size={16} />}
              onClick={handleOpenAddModal}
            >
              {t('myVehicles.addNewVehicle')}
            </Button>
          }
        />
      ) : (
        <>
          <div className="mb-3.5 flex items-center justify-between gap-2 lg:hidden">
            <h2 className="text-sm font-bold text-secondary">
              {t('myVehicles.pageTitle')} ({myVehicles.length})
            </h2>
            <div
              className="flex items-center rounded-xl border border-border-light bg-white p-1 shadow-xs"
              role="group"
              aria-label="Grid layout"
            >
              <button
                type="button"
                onClick={() => handleMobileColsChange(1)}
                aria-label="1 column grid"
                aria-pressed={mobileCols === 1}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition ${
                  mobileCols === 1
                    ? 'bg-secondary text-white'
                    : 'text-gray-500 hover:text-secondary'
                }`}
              >
                <Square size={13} />
                <span>1</span>
              </button>
              <button
                type="button"
                onClick={() => handleMobileColsChange(2)}
                aria-label="2 column grid"
                aria-pressed={mobileCols === 2}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition ${
                  mobileCols === 2
                    ? 'bg-secondary text-white'
                    : 'text-gray-500 hover:text-secondary'
                }`}
              >
                <LayoutGrid size={13} />
                <span>2</span>
              </button>
            </div>
          </div>

          <div
            className={`grid gap-3 sm:gap-5 ${
              mobileCols === 2
                ? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid-cols-1 lg:grid-cols-3 xl:grid-cols-4'
            }`}
          >
            {myVehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border-light bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/70 hover:shadow-md"
              >
                <div
                  className={`relative w-full cursor-pointer overflow-hidden bg-gray-100 ${
                    mobileCols === 2 ? 'h-28 sm:h-44' : 'h-44'
                  }`}
                  onClick={() => navigate(vehicle.slug ? `/${vehicle.slug}` : `/tempo/${vehicle.id}`)}
                >
                  <img
                    src={vehicle.photos?.[0]}
                    alt={vehicle.vehicleName}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVehicleStatus(vehicle.id);
                    }}
                    className={`absolute cursor-pointer border-0 bg-transparent p-0 ${
                      mobileCols === 2 ? 'right-2 top-2' : 'right-3 top-3'
                    }`}
                    title="Click to toggle Active / Inactive"
                  >
                    <Badge variant={vehicle.status === 'Active' ? 'active' : 'inactive'}>
                      {vehicle.status === 'Active' ? t('common.active') : t('common.inactive')}
                    </Badge>
                  </button>
                </div>

                <div className={`flex flex-1 flex-col ${mobileCols === 2 ? 'p-2.5 sm:p-4' : 'p-4'}`}>
                  <h3
                    onClick={() => navigate(vehicle.slug ? `/${vehicle.slug}` : `/tempo/${vehicle.id}`)}
                    className={`cursor-pointer truncate font-bold text-secondary hover:text-primary ${
                      mobileCols === 2 ? 'text-xs sm:text-base' : 'text-base'
                    }`}
                  >
                    {translateVehicleType(t, vehicle.vehicleName)}
                  </h3>

                  <div
                    className={`flex flex-col gap-1 text-muted ${
                      mobileCols === 2 ? 'mt-1 text-[11px] sm:mt-1.5 sm:text-xs' : 'mt-1.5 text-xs'
                    }`}
                  >
                    {vehicle.vehicleCapacity && (
                      <div className="flex items-center gap-1.5">
                        <Package size={13} className="shrink-0 text-primary" />
                        <span className="truncate">{vehicle.vehicleCapacity}</span>
                      </div>
                    )}
                    {(vehicle.area || vehicle.city) && (
                      <div className="flex items-center gap-1.5">
                        <MapPin size={13} className="shrink-0 text-primary" />
                        <span className="truncate">
                          {[localizeDynamicText(vehicle.area, i18n.language), localizeDynamicText(vehicle.city, i18n.language)]
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div
                    className={`mt-auto grid grid-cols-2 border-t border-border-light ${
                      mobileCols === 2
                        ? 'gap-1.5 pt-2.5 sm:mt-4 sm:gap-2.5 sm:pt-3'
                        : 'mt-4 gap-2.5 pt-3'
                    }`}
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Pencil size={mobileCols === 2 ? 12 : 14} />}
                      className={mobileCols === 2 ? '!px-1.5 !py-1.5 !text-[11px] sm:!px-3 sm:!text-xs' : ''}
                      onClick={() => setEditingVehicle(vehicle)}
                    >
                      {t('common.edit')}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      icon={<Trash2 size={mobileCols === 2 ? 12 : 14} />}
                      className={mobileCols === 2 ? '!px-1.5 !py-1.5 !text-[11px] sm:!px-3 sm:!text-xs' : ''}
                      onClick={() => setDeletingVehicle(vehicle)}
                    >
                      {t('common.delete')}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Add New Vehicle Modal */}
      <Modal
        open={addModalOpen}
        title={t('myVehicles.addNewVehicle')}
        onClose={() => setAddModalOpen(false)}
      >
        {addError && (
          <div className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
            {addError}
          </div>
        )}
        {merchant && (
          <VehicleForm
            initialValues={{
              ownerName: merchant.name || '',
              mobileNumber: merchant.mobile_number || '',
              address: merchant.address || '',
            }}
            onSubmit={handleAddSubmit}
            submitLabel={addSubmitting ? t('addTempo.saving') : t('myVehicles.addNewVehicle')}
          />
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editingVehicle)}
        title={t('myVehicles.editVehicle')}
        onClose={() => setEditingVehicle(null)}
      >
        {editingVehicle && (
          <VehicleForm
            initialValues={editingVehicle}
            onSubmit={handleEditSubmit}
            submitLabel={t('myVehicles.saveChanges')}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingVehicle)}
        title={t('myVehicles.deleteConfirmTitle')}
        onClose={() => setDeletingVehicle(null)}
      >
        <p className="mb-4 text-sm text-gray-700">
          {t('myVehicles.deleteConfirmDesc', {
            name: deletingVehicle?.vehicleName || '',
          })}
        </p>
        <div className="flex gap-2.5">
          <Button variant="outline" fullWidth onClick={() => setDeletingVehicle(null)}>
            {t('common.cancel')}
          </Button>
          <Button variant="danger" fullWidth onClick={handleConfirmDelete}>
            {t('myVehicles.confirmDelete')}
          </Button>
        </div>
      </Modal>
    </PageContainer>
  );
}
