import { useState } from 'react';
import { Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { VehicleForm } from '../../components/forms/VehicleForm';
import { PageContainer } from '../../components/layout/PageContainer';
import { useAppContext } from '../../context/AppContext';

export function MyVehicles() {
  const navigate = useNavigate();
  const {
    merchant,
    myVehicles,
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
    <PageContainer title="My Vehicles">
      <Breadcrumb items={[{ label: 'My Vehicles' }]} />

      {!merchant ? (
        <EmptyState
          icon={<Lock size={22} />}
          title="Merchant Login Required"
          description="Login or register as a merchant to view and manage your listed tempos."
          action={
            <Button variant="primary" size="md" onClick={() => setIsAuthPopupOpen(true)}>
              Login / Register Merchant
            </Button>
          }
        />
      ) : myVehicles.length === 0 ? (
        <EmptyState
          title="No Vehicles Listed Yet"
          description="Add your tempo to start receiving direct rental calls from customers."
          action={
            <Button
              variant="primary"
              size="md"
              icon={<Plus size={16} />}
              onClick={handleOpenAddModal}
            >
              Add New Vehicle
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {myVehicles.map((vehicle) => (
            <div key={vehicle.id} className="rounded-2xl border border-border-light bg-white p-3">
              <div className="flex items-center gap-3">
                <div
                  className="h-[68px] w-[78px] shrink-0 cursor-pointer overflow-hidden rounded-lg bg-gray-100"
                  onClick={() => navigate(`/tempo/${vehicle.id}`)}
                >
                  <img
                    src={vehicle.photos?.[0]}
                    alt={vehicle.vehicleName}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-[15px] font-bold text-secondary">{vehicle.vehicleName}</h3>
                  {vehicle.vehicleNumber && (
                    <p className="mb-1.5 mt-0.5 text-[12.5px] text-muted">{vehicle.vehicleNumber}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleVehicleStatus(vehicle.id)}
                    className="cursor-pointer border-0 bg-transparent p-0"
                    title="Click to toggle Active / Inactive"
                  >
                    <Badge variant={vehicle.status === 'Active' ? 'active' : 'inactive'}>
                      {vehicle.status}
                    </Badge>
                  </button>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Pencil size={14} />}
                  onClick={() => setEditingVehicle(vehicle)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  icon={<Trash2 size={14} />}
                  onClick={() => setDeletingVehicle(vehicle)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {merchant && (
        <div className="mt-4.5">
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            icon={<Plus size={18} />}
            onClick={handleOpenAddModal}
          >
            Add New Vehicle
          </Button>
        </div>
      )}

      {/* Add New Vehicle Modal */}
      <Modal
        open={addModalOpen}
        title="Add New Vehicle"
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
            submitLabel={addSubmitting ? 'Saving...' : 'Add Vehicle'}
          />
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editingVehicle)}
        title="Edit Vehicle Details"
        onClose={() => setEditingVehicle(null)}
      >
        {editingVehicle && (
          <VehicleForm
            initialValues={editingVehicle}
            onSubmit={handleEditSubmit}
            submitLabel="Save Changes"
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingVehicle)}
        title="Delete Vehicle"
        onClose={() => setDeletingVehicle(null)}
      >
        <p className="mb-4 text-sm text-gray-700">
          Are you sure you want to remove <strong>{deletingVehicle?.vehicleName}</strong> (
          {deletingVehicle?.vehicleNumber})?
        </p>
        <div className="flex gap-2.5">
          <Button variant="outline" fullWidth onClick={() => setDeletingVehicle(null)}>
            Cancel
          </Button>
          <Button variant="danger" fullWidth onClick={handleConfirmDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </PageContainer>
  );
}
