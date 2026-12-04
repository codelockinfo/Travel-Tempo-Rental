import { useState } from 'react';
import { Lock, MapPin, Package, Pencil, Plus, Trash2 } from 'lucide-react';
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
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {myVehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border-light bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/70 hover:shadow-md"
            >
              <div
                className="relative h-44 w-full cursor-pointer overflow-hidden bg-gray-100"
                onClick={() => navigate(`/tempo/${vehicle.id}`)}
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
                  className="absolute right-3 top-3 cursor-pointer border-0 bg-transparent p-0"
                  title="Click to toggle Active / Inactive"
                >
                  <Badge variant={vehicle.status === 'Active' ? 'active' : 'inactive'}>
                    {vehicle.status === 'Active' ? t('common.active') : t('common.inactive')}
                  </Badge>
                </button>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3
                  onClick={() => navigate(`/tempo/${vehicle.id}`)}
                  className="cursor-pointer truncate text-base font-bold text-secondary hover:text-primary"
                >
                  {translateVehicleType(t, vehicle.vehicleName)}
                </h3>

                <div className="mt-1.5 flex flex-col gap-1 text-xs text-muted">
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

                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-border-light pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Pencil size={14} />}
                    onClick={() => setEditingVehicle(vehicle)}
                  >
                    {t('common.edit')}
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={<Trash2 size={14} />}
                    onClick={() => setDeletingVehicle(vehicle)}
                  >
                    {t('common.delete')}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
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
