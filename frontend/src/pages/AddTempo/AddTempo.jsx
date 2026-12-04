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

      <div className="py-1">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          {/* Left Hero Column */}
          <div className="lg:col-span-5">
            
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-secondary lg:text-[34px]">
              Put Your Tempo
              <br />
              on the <span className="text-primary">Road to Growth.</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Introduce your vehicle to customers searching for local transport. Add your details
              and a few clear photos to get started.
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-border-light bg-gray-100 shadow-md">
              <img
                src={VEHICLE_IMAGES.mini}
                alt="Put Your Tempo on the Road to Growth"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>

          {/* Right Form Column */}
          <div className="flex flex-col lg:col-span-7">
            {!merchant ? (
              <div className="flex flex-1 items-center justify-center rounded-2xl border border-border-light bg-white p-6 shadow-sm">
                <EmptyState
                  icon={<Lock size={22} />}
                  title="Login Required"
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
              </div>
            ) : (
              <div className="flex flex-1 flex-col rounded-2xl border border-border-light bg-white p-5 shadow-sm lg:p-7">
                {error && (
                  <div className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                    {error}
                  </div>
                )}
                <VehicleForm
                  key={merchant.id}
                  layout="grid"
                  initialValues={{
                    ownerName: merchant.name || '',
                    mobileNumber: merchant.mobile_number || '',
                    address: merchant.address || '',
                  }}
                  onSubmit={handleSubmit}
                  submitLabel={submitting ? 'Saving...' : 'Submit Details →'}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
