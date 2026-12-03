import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { APP_CONFIG } from '../constants/appConfig';
import { VEHICLE_CATEGORIES } from '../constants/mockData';
import { fetchMerchantProfile } from '../services/merchantAuthService';
import { createReviewApi, fetchReviews, normalizeReview } from '../services/reviewService';
import { fetchPublicVehicleTypes } from '../services/vehicleTypeService';
import { fetchPublicSiteSettings } from '../services/siteSettingsService';
import {
  createVehicleApi,
  deleteVehicleApi,
  fetchMyVehicles as fetchMyVehiclesApi,
  fetchPublicVehicles,
  normalizeVehicle,
  updateVehicleApi,
} from '../services/vehicleService';

const AppContext = createContext(null);

const GUEST_PROFILE = {
  name: 'Guest User',
  mobileNumber: 'Not logged in',
  city: 'Surat, Gujarat',
};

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

  const [vehicles, setVehicles] = useState([]);
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [myVehiclesList, setMyVehiclesList] = useState([]);
  const [dbVehicleTypes, setDbVehicleTypes] = useState([]);
  const [vehicleTypesLoaded, setVehicleTypesLoaded] = useState(false);
  const [siteSettings, setSiteSettings] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [language, setLanguage] = useState('English');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [userProfile, setUserProfile] = useState(() =>
    merchant
      ? {
          name: merchant.name,
          mobileNumber: merchant.mobile_number,
          city: `${merchant.city || 'Surat'}, Gujarat`,
        }
      : GUEST_PROFILE
  );

  const [filters, setFilters] = useState({
    query: '',
    vehicleType: 'All',
    area: 'All Areas',
    minRating: 0,
  });

  const refreshVehicles = useCallback(async (activeMerchantId = merchant?.id) => {
    setVehiclesLoading(true);
    try {
      const res = await fetchPublicVehicles({ limit: 50 });
      const rows = res?.data?.vehicles || [];
      setVehicles(rows.map((r) => normalizeVehicle(r, activeMerchantId)));
    } catch {
      setVehicles([]);
    } finally {
      setVehiclesLoading(false);
    }
  }, [merchant?.id]);

  const refreshReviews = useCallback(async () => {
    try {
      const res = await fetchReviews();
      const rows = res?.data?.reviews || [];
      setReviews(rows.map(normalizeReview));
    } catch {
      setReviews([]);
    }
  }, []);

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

  const refreshVehicleTypes = useCallback(async () => {
    try {
      const res = await fetchPublicVehicleTypes();
      const rows = res?.data?.vehicleTypes || [];
      setDbVehicleTypes(rows);
      setVehicleTypesLoaded(true);
    } catch {
      setDbVehicleTypes([]);
    }
  }, []);

  const refreshSiteSettings = useCallback(async () => {
    try {
      const res = await fetchPublicSiteSettings();
      setSiteSettings(res?.data?.settings || null);
    } catch {
      setSiteSettings(null);
    }
  }, []);

  useEffect(() => {
    refreshVehicles();
    refreshReviews();
    refreshVehicleTypes();
    refreshSiteSettings();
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
          setUserProfile(GUEST_PROFILE);
        });
    }
  }, [
    refreshVehicles,
    refreshReviews,
    refreshVehicleTypes,
    refreshSiteSettings,
    refreshMyVehicles,
  ]);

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
    setUserProfile(GUEST_PROFILE);
  };

  const addVehicle = async (vehicleData) => {
    const payload = {
      vehicle_name: vehicleData.vehicleType,
      vehicle_type: vehicleData.vehicleType,
      vehicle_number: vehicleData.vehicleNumber ? vehicleData.vehicleNumber.toUpperCase() : null,
      vehicle_capacity: vehicleData.vehicleCapacity,
      description: vehicleData.rentalFor || 'Goods & Shifting',
      vehicle_photos: vehicleData.photos || [],
      city: 'Surat',
      area: vehicleData.area || merchant?.area || 'Adajan',
      address: vehicleData.address,
    };

    const res = await createVehicleApi(payload);
    await Promise.all([
      refreshVehicles(merchant?.id),
      refreshMyVehicles(merchant?.id),
      refreshVehicleTypes(),
    ]);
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
    await Promise.all([
      refreshVehicles(merchant?.id),
      refreshMyVehicles(merchant?.id),
      refreshVehicleTypes(),
    ]);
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

  const addReview = async ({ vehicleId, reviewerName, rating, comment }) => {
    const res = await createReviewApi({
      vehicle_id: Number(vehicleId),
      reviewer_name: reviewerName || 'Happy Customer',
      rating: Number(rating),
      review_text: comment,
    });
    await Promise.all([refreshReviews(), refreshVehicles(merchant?.id)]);
    return res?.data?.review;
  };

  const resetFilters = () => {
    setFilters({
      query: '',
      vehicleType: 'All',
      area: 'All Areas',
      minRating: 0,
    });
  };

  const vehicleTypes = useMemo(() => {
    if (vehicleTypesLoaded) {
      return dbVehicleTypes.map((t) => t.name);
    }
    return VEHICLE_CATEGORIES.filter((c) => c !== 'All');
  }, [vehicleTypesLoaded, dbVehicleTypes]);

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
        vehiclesLoading,
        dbVehicleTypes,
        vehicleTypes,
        refreshVehicleTypes,
        siteSettings,
        refreshSiteSettings,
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
