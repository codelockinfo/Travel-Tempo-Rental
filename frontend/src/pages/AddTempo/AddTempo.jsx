import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { VehicleForm } from '../../components/forms/VehicleForm';
import { PageContainer } from '../../components/layout/PageContainer';
import { VEHICLE_IMAGES } from '../../constants/images';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';

export function AddTempo() {
  const navigate = useNavigate();
  const { merchant, addVehicle, refreshVehicleTypes, setIsAuthPopupOpen, setPendingAuthRoute } = useAppContext();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    refreshVehicleTypes();
  }, [refreshVehicleTypes]);

  useEffect(() => {
    if (!merchant) {
      setPendingAuthRoute(ROUTES.ADD_TEMPO);
      setIsAuthPopupOpen(true);
    }
  }, [merchant, setIsAuthPopupOpen, setPendingAuthRoute]);

  const handleSubmit = async (formData) => {
    setError('');
    setSubmitting(true);
    try {
      await addVehicle(formData);
      navigate(ROUTES.MY_VEHICLES);
    } catch (err) {
      setError(err.message || 'Failed to save vehicle. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer title="Add Your Tempo">
      <Breadcrumb items={[{ label: 'Add Your Tempo' }]} />

      <div className="mb-4 rounded-3xl border-t-4 border-primary bg-gradient-to-br from-dark-surface to-[#2B2F36] px-4 py-5 text-center text-white">
        <h2 className="text-xl font-bold">Add Your Tempo</h2>
        <p className="mb-3 mt-1 text-xs text-gray-300">
          Become a part of our growing Tempo Rental Network
        </p>
        <img
          src={VEHICLE_IMAGES.mini}
          alt="Add Your Tempo"
          className="mx-auto h-[76px] w-[110px] rounded-xl border-2 border-primary object-cover"
        />
      </div>

      {!merchant ? (
        <EmptyState
          icon={<Lock size={22} />}
          title=" Login Required"
          description="Please login or register as a merchant to list your tempo."
          action={
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setPendingAuthRoute(ROUTES.ADD_TEMPO);
                setIsAuthPopupOpen(true);
              }}
            >
              Login / Register Merchant
            </Button>
          }
        />
      ) : (
        <div className="rounded-2xl border border-border-light bg-white p-4">
          {error && (
            <div className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </div>
          )}
          <VehicleForm
            key={merchant.id}
            initialValues={{
              ownerName: merchant.name || '',
              mobileNumber: merchant.mobile_number || '',
              address: merchant.address || '',
            }}
            onSubmit={handleSubmit}
            submitLabel={submitting ? 'Saving...' : 'Submit Details'}
          />
        </div>
      )}
    </PageContainer>
  );
}
