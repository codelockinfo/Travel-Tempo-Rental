import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { APP_CONFIG } from '../constants/appConfig';
import { INITIAL_REVIEWS, INITIAL_VEHICLES } from '../constants/mockData';
import { fetchMerchantProfile } from '../services/merchantAuthService';
import {
  createVehicleApi,
  deleteVehicleApi,
  fetchMyVehicles as fetchMyVehiclesApi,
  fetchPublicVehicles,
  normalizeVehicle,
  updateVehicleApi,
} from '../services/vehicleService';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState(`${APP_CONFIG.defaultCity}, Gujarat`);
  const [currentAddress, setCurrentAddress] = useState('');
  const [isLocationPopupOpen, setIsLocationPopupOpen] = useState(false);

  // Merchant Auth State
  const [merchant, setMerchant] = useState(() => {
    try {
      const saved = localStorage.getItem('merchant_data');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);
  const [pendingAuthRoute, setPendingAuthRoute] = useState(null);

  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [myVehiclesList, setMyVehiclesList] = useState([]);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [language, setLanguage] = useState('English');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [userProfile, setUserProfile] = useState({
    name: merchant?.name || 'Rameshbhai Patel',
    mobileNumber: merchant?.mobile_number || '+91 98765 43210',
    city: merchant?.city ? `${merchant.city}, Gujarat` : 'Surat, Gujarat',
  });

  const [filters, setFilters] = useState({
    query: '',
    vehicleType: 'All',
    area: 'All Areas',
    minRating: 0,
  });

  const refreshVehicles = useCallback(async (activeMerchantId = merchant?.id) => {
    try {
      const res = await fetchPublicVehicles({ limit: 50 });
      const rows = res?.data?.vehicles || [];
      if (rows.length > 0) {
        setVehicles(rows.map((r) => normalizeVehicle(r, activeMerchantId)));
      }
    } catch {
      // Fallback gracefully if backend is unreachable
    }
  }, [merchant?.id]);

  const refreshMyVehicles = useCallback(async (activeMerchantId = merchant?.id) => {
    const token = localStorage.getItem('merchant_token');
    if (!token) {
      setMyVehiclesList([]);
      return;
    }
    try {
      const res = await fetchMyVehiclesApi();
      const rows = res?.data?.vehicles || [];
      setMyVehiclesList(rows.map((r) => normalizeVehicle(r, activeMerchantId)));
    } catch {
      setMyVehiclesList([]);
    }
  }, [merchant?.id]);

  useEffect(() => {
    refreshVehicles();
    const token = localStorage.getItem('merchant_token');
    if (token) {
      fetchMerchantProfile()
        .then((res) => {
          const m = res?.data?.merchant;
          if (m) {
            setMerchant(m);
            localStorage.setItem('merchant_data', JSON.stringify(m));
            setUserProfile({
              name: m.name,
              mobileNumber: m.mobile_number,
              city: `${m.city || 'Surat'}, Gujarat`,
            });
            refreshMyVehicles(m.id);
          }
        })
        .catch(() => {
          localStorage.removeItem('merchant_token');
          localStorage.removeItem('merchant_data');
          setMerchant(null);
        });
    }
  }, [refreshVehicles, refreshMyVehicles]);

  const requireMerchantAuth = (targetRoute, navigate) => {
    if (merchant && localStorage.getItem('merchant_token')) {
      navigate(targetRoute);
      return;
    }
    setPendingAuthRoute(targetRoute);
    setIsAuthPopupOpen(true);
  };

  const completeMerchantAuth = async ({ token, merchant: loggedMerchant }, navigate) => {
    localStorage.setItem('merchant_token', token);
    localStorage.setItem('merchant_data', JSON.stringify(loggedMerchant));
    setMerchant(loggedMerchant);
    setUserProfile({
      name: loggedMerchant.name,
      mobileNumber: loggedMerchant.mobile_number,
      city: `${loggedMerchant.city || 'Surat'}, Gujarat`,
    });
    setIsAuthPopupOpen(false);
    await Promise.all([
      refreshVehicles(loggedMerchant.id),
      refreshMyVehicles(loggedMerchant.id),
    ]);
    if (pendingAuthRoute && navigate) {
      const dest = pendingAuthRoute;
      setPendingAuthRoute(null);
      navigate(dest);
    }
  };

  const logoutMerchant = () => {
    localStorage.removeItem('merchant_token');
    localStorage.removeItem('merchant_data');
    setMerchant(null);
    setMyVehiclesList([]);
    setPendingAuthRoute(null);
  };

  const addVehicle = async (vehicleData) => {
    const payload = {
      vehicle_name: `${vehicleData.vehicleType} - ${vehicleData.vehicleCapacity}`,
      vehicle_type: vehicleData.vehicleType,
      vehicle_number: vehicleData.vehicleNumber.toUpperCase(),
      vehicle_capacity: vehicleData.vehicleCapacity,
      description: vehicleData.rentalFor || 'Goods & Shifting',
      vehicle_photos: vehicleData.photos || [],
      city: 'Surat',
      area: vehicleData.area || merchant?.area || 'Adajan',
      address: vehicleData.address,
    };

    const res = await createVehicleApi(payload);
    await Promise.all([refreshVehicles(merchant?.id), refreshMyVehicles(merchant?.id)]);
    return res?.data?.vehicle;
  };

  const updateVehicle = async (id, updates) => {
    await updateVehicleApi(id, {
      vehicle_type: updates.vehicleType,
      vehicle_capacity: updates.vehicleCapacity,
      vehicle_name: updates.vehicleName,
      vehicle_number: updates.vehicleNumber,
      address: updates.address,
      vehicle_photos: updates.photos,
      status: updates.status ? updates.status.toLowerCase() : undefined,
    });
    await Promise.all([refreshVehicles(merchant?.id), refreshMyVehicles(merchant?.id)]);
  };

  const deleteVehicle = async (id) => {
    await deleteVehicleApi(id);
    await Promise.all([refreshVehicles(merchant?.id), refreshMyVehicles(merchant?.id)]);
  };

  const toggleVehicleStatus = async (id) => {
    const target = myVehiclesList.find((v) => v.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'inactive' : 'active';
    await updateVehicleApi(id, { status: nextStatus });
    await Promise.all([refreshVehicles(merchant?.id), refreshMyVehicles(merchant?.id)]);
  };

  const addReview = ({ vehicleId, reviewerName, rating, comment, photo }) => {
    const newReview = {
      id: Date.now(),
      vehicleId: Number(vehicleId),
      reviewerName: reviewerName || 'Happy Customer',
      rating: Number(rating),
      comment,
      dateLabel: 'Just now',
      photo: photo || null,
    };
    setReviews((prev) => [newReview, ...prev]);
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== Number(vehicleId)) return v;
        const nextCount = v.reviewCount + 1;
        const nextRating = Number(
          (((v.rating * v.reviewCount) + Number(rating)) / nextCount).toFixed(1)
        );
        return { ...v, reviewCount: nextCount, rating: nextRating };
      })
    );
    return newReview;
  };

  const resetFilters = () => {
    setFilters({
      query: '',
      vehicleType: 'All',
      area: 'All Areas',
      minRating: 0,
    });
  };

  const myVehicles = useMemo(() => myVehiclesList, [myVehiclesList]);

  return (
    <AppContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        currentAddress,
        setCurrentAddress,
        isLocationPopupOpen,
        setIsLocationPopupOpen,
        merchant,
        isAuthPopupOpen,
        setIsAuthPopupOpen,
        pendingAuthRoute,
        setPendingAuthRoute,
        requireMerchantAuth,
        completeMerchantAuth,
        logoutMerchant,
        vehicles,
        myVehicles,
        reviews,
        language,
        setLanguage,
        notificationsEnabled,
        setNotificationsEnabled,
        userProfile,
        setUserProfile,
        filters,
        setFilters,
        resetFilters,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        toggleVehicleStatus,
        addReview,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
