import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppContext, useAppContext } from './appContextStore';
import { LANGUAGE_STORAGE_KEY } from '../i18n/i18n';
import { APP_CONFIG } from '../constants/appConfig';
import { syncI18nSiteName } from '../i18n/i18n';
import { fetchMerchantProfile } from '../services/merchantAuthService';
import { createReviewApi, fetchReviews, normalizeReview } from '../services/reviewService';
import { fetchPublicVehicleTypes } from '../services/vehicleTypeService';
import { fetchPublicSiteSettings } from '../services/siteSettingsService';
import { searchTemposByLocation } from '../services/tempoSearchService';
import { clearNativeAuthToken, syncAuthTokenToNative } from '../utils/nativeBridge';
import {
  createVehicleApi,
  deleteVehicleApi,
  fetchMyVehicles as fetchMyVehiclesApi,
  normalizeVehicle,
  updateVehicleApi,
} from '../services/vehicleService';

const DEFAULT_LOCATION = {
  name: `${APP_CONFIG.defaultCity}, Gujarat`,
  city: APP_CONFIG.defaultCity,
  area: '',
  state: 'Gujarat',
  country: 'India',
  formattedAddress: `${APP_CONFIG.defaultCity}, Gujarat, India`,
  latitude: 21.1702,
  longitude: 72.8311,
};

const GUEST_PROFILE = {
  name: 'Guest User',
  mobileNumber: 'Not logged in',
  city: 'Surat, Gujarat',
};

function loadSavedLocation() {
  try {
    const raw = localStorage.getItem('selected_location');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.city || parsed.name)) {
        if (parsed.city === 'સુરત') {
          return { ...parsed, city: 'Surat', name: parsed.area ? `${parsed.area}, Surat` : 'Surat, Gujarat' };
        }
        return parsed;
      }
    }
  } catch {
    // ignore storage parse error
  }
  return DEFAULT_LOCATION;
}

export function AppProvider({ children }) {
  const [selectedLocation, setSelectedLocationState] = useState(loadSavedLocation);
  const [pageSeoLocation, setPageSeoLocation] = useState(null);
  const [currentAddress, setCurrentAddress] = useState('');
  const [isLocationPopupOpen, setIsLocationPopupOpen] = useState(false);
  const [radiusKm, setRadiusKm] = useState(15);

  const selectedCity = useMemo(() => {
    if (selectedLocation.area && selectedLocation.city) {
      return `${selectedLocation.area}, ${selectedLocation.city}`;
    }
    if (selectedLocation.city && selectedLocation.state) {
      return `${selectedLocation.city}, ${selectedLocation.state}`;
    }
    return selectedLocation.name || selectedLocation.city || 'Select Location';
  }, [selectedLocation]);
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
  const [isReviewPopupOpen, setIsReviewPopupOpen] = useState(false);
  const [reviewPopupVehicleId, setReviewPopupVehicleId] = useState(null);

  const openReviewPopup = useCallback((vehicleId = null) => {
    setReviewPopupVehicleId(vehicleId || null);
    setIsReviewPopupOpen(true);
  }, []);

  const closeReviewPopup = useCallback(() => {
    setIsReviewPopupOpen(false);
    setReviewPopupVehicleId(null);
  }, []);

  const [vehicles, setVehicles] = useState([]);
  const [googleBusinesses, setGoogleBusinesses] = useState([]);
  const [googleStatus, setGoogleStatus] = useState({
    usedFallback: false,
    configured: true,
    error: null,
  });
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [myVehiclesList, setMyVehiclesList] = useState([]);
  const [dbVehicleTypes, setDbVehicleTypes] = useState([]);
  const [vehicleTypesLoaded, setVehicleTypesLoaded] = useState(false);
  const [siteSettings, setSiteSettings] = useState(() => {
    try {
      const raw = localStorage.getItem('tw_site_settings');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [siteSettingsLoaded, setSiteSettingsLoaded] = useState(() => {
    try {
      return Boolean(localStorage.getItem('tw_site_settings'));
    } catch {
      return false;
    }
  });
  const [reviews, setReviews] = useState([]);
  const [reviewRefreshTick, setReviewRefreshTick] = useState(0);
  const { i18n } = useTranslation();
  const language = ['en', 'gu', 'hi'].includes(i18n.language) ? i18n.language : 'en';
  const setLanguage = useCallback(
    (lng) => {
      const nextLng = ['en', 'gu', 'hi'].includes(lng) ? lng : 'en';
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLng);
      i18n.changeLanguage(nextLng);
    },
    [i18n]
  );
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
    radius: 15,
  });

  const updateSelectedLocation = useCallback((nextLoc) => {
    const normalized = {
      name: nextLoc.name || nextLoc.city || 'Surat, Gujarat',
      city: nextLoc.city || '',
      area: nextLoc.area || '',
      state: nextLoc.state || '',
      country: nextLoc.country || 'India',
      formattedAddress: nextLoc.formattedAddress || nextLoc.name || '',
      latitude: nextLoc.latitude ?? null,
      longitude: nextLoc.longitude ?? null,
    };
    setSelectedLocationState(normalized);
    localStorage.setItem('selected_location', JSON.stringify(normalized));
  }, []);

  const refreshLocationTempos = useCallback(
    async (
      loc = selectedLocation,
      activeMerchantId = merchant?.id,
      customFilters = {}
    ) => {
      setVehiclesLoading(true);
      try {
        const res = await searchTemposByLocation({
          city: loc.city || '',
          area: loc.area || '',
          lat: loc.latitude,
          lng: loc.longitude,
          radius: customFilters.radius ?? radiusKm,
          vehicleType: customFilters.vehicleType || '',
          minRating: customFilters.minRating || 0,
          query: customFilters.query || '',
        });

        const data = res?.data || {};
        const dbRows = data.happyTravellerVehicles || [];
        setVehicles(dbRows.map((r) => normalizeVehicle(r, activeMerchantId)));
        setGoogleBusinesses(data.googleBusinesses || []);
        setGoogleStatus(
          data.googleStatus || { usedFallback: false, configured: true, error: null }
        );
      } catch {
        setVehicles([]);
        setGoogleBusinesses([]);
      } finally {
        setVehiclesLoading(false);
      }
    },
    [selectedLocation, merchant?.id, radiusKm]
  );

  const refreshReviews = useCallback(async () => {
    try {
      const res = await fetchReviews({ scope: 'platform' });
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
      const next = res?.data?.settings || null;
      setSiteSettings(next);
      try {
        if (next) localStorage.setItem('tw_site_settings', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
    } catch {
      // Keep cached settings if fetch fails
    } finally {
      setSiteSettingsLoaded(true);
    }
  }, []);

  useEffect(() => {
    syncI18nSiteName(siteSettings?.site_name);
  }, [siteSettings?.site_name]);

  useEffect(() => {
    refreshLocationTempos(selectedLocation, merchant?.id);
  }, [selectedLocation, radiusKm, refreshLocationTempos, merchant?.id]);

  useEffect(() => {
    refreshReviews();
    refreshVehicleTypes();
    refreshSiteSettings();
    const token = localStorage.getItem('merchant_token');
    if (token) {
      fetchMerchantProfile()
        .then((res) => {
          const m = res?.data?.merchant;
          if (m) {
            syncAuthTokenToNative(token);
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
          clearNativeAuthToken();
          setMerchant(null);
          setUserProfile(GUEST_PROFILE);
        });
    }
  }, [refreshReviews, refreshVehicleTypes, refreshSiteSettings, refreshMyVehicles]);

  useEffect(() => {
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      if (window.location.pathname.startsWith('/admin')) return;
      refreshReviews();
      refreshLocationTempos(selectedLocation, merchant?.id);
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [refreshReviews, refreshLocationTempos, selectedLocation, merchant?.id]);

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
    syncAuthTokenToNative(token);
    setMerchant(loggedMerchant);
    setUserProfile({
      name: loggedMerchant.name,
      mobileNumber: loggedMerchant.mobile_number,
      city: `${loggedMerchant.city || 'Surat'}, Gujarat`,
    });
    setIsAuthPopupOpen(false);
    await Promise.all([
      refreshLocationTempos(selectedLocation, loggedMerchant.id),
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
    clearNativeAuthToken();
    setMerchant(null);
    setMyVehiclesList([]);
    setPendingAuthRoute(null);
    setUserProfile(GUEST_PROFILE);
  };

  const addVehicle = async (vehicleData) => {
    const availableForList = Array.isArray(vehicleData.availableFor)
      ? vehicleData.availableFor
      : [];
    const payload = {
      vehicle_name: vehicleData.vehicleType,
      vehicle_type: vehicleData.vehicleType,
      vehicle_capacity: vehicleData.vehicleCapacity,
      description:
        vehicleData.description?.trim() ||
        vehicleData.rentalFor ||
        (availableForList.length ? availableForList.join(', ') : 'Goods & Shifting'),
      available_for: availableForList,
      vehicle_photos: vehicleData.photos || [],
      city: selectedLocation.city || 'Surat',
      area: vehicleData.area || selectedLocation.area || merchant?.area || 'Adajan',
      address: vehicleData.address,
    };

    const res = await createVehicleApi(payload);
    await Promise.all([
      refreshLocationTempos(selectedLocation, merchant?.id),
      refreshMyVehicles(merchant?.id),
      refreshVehicleTypes(),
    ]);
    return res?.data?.vehicle;
  };

  const updateVehicle = async (id, updates) => {
    await updateVehicleApi(id, {
      vehicle_name: updates.vehicleName || updates.vehicleType,
      vehicle_type: updates.vehicleType,
      vehicle_capacity: updates.vehicleCapacity,
      description:
        updates.description !== undefined
          ? updates.description.trim() || 'Goods & Shifting'
          : updates.rentalFor,
      address: updates.address,
      available_for: updates.availableFor,
      vehicle_photos: updates.photos,
      status: updates.status ? updates.status.toLowerCase() : undefined,
    });
    await Promise.all([
      refreshLocationTempos(selectedLocation, merchant?.id),
      refreshMyVehicles(merchant?.id),
      refreshVehicleTypes(),
    ]);
  };

  const deleteVehicle = async (id) => {
    await deleteVehicleApi(id);
    await Promise.all([
      refreshLocationTempos(selectedLocation, merchant?.id),
      refreshMyVehicles(merchant?.id),
    ]);
  };

  const toggleVehicleStatus = async (id) => {
    const target = myVehiclesList.find((v) => v.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'inactive' : 'active';
    await updateVehicleApi(id, { status: nextStatus });
    await Promise.all([
      refreshLocationTempos(selectedLocation, merchant?.id),
      refreshMyVehicles(merchant?.id),
    ]);
  };

  const addReview = async ({
    vehicleId,
    reviewerName,
    reviewerMobile,
    reviewerEmail,
    reviewerCity,
    rating,
    comment,
    photos,
  }) => {
    const res = await createReviewApi({
      vehicle_id: vehicleId ? Number(vehicleId) : null,
      reviewer_name: reviewerName || 'Happy Customer',
      reviewer_mobile: reviewerMobile || '',
      reviewer_email: reviewerEmail || '',
      reviewer_city: reviewerCity || '',
      rating: Number(rating),
      review_text: comment,
      review_images: Array.isArray(photos) ? photos : [],
    });
    setReviewRefreshTick((prev) => prev + 1);
    await Promise.all([refreshReviews(), refreshLocationTempos(selectedLocation, merchant?.id)]);
    return res?.data?.review;
  };

  const resetFilters = () => {
    setFilters({
      query: '',
      vehicleType: 'All',
      area: 'All Areas',
      minRating: 0,
      radius: 15,
    });
  };

  const vehicleTypes = useMemo(
    () => dbVehicleTypes.map((t) => t.name),
    [dbVehicleTypes]
  );

  const siteName = useMemo(
    () => siteSettings?.site_name?.trim() || APP_CONFIG.appName,
    [siteSettings]
  );

  const myVehicles = useMemo(() => myVehiclesList, [myVehiclesList]);

  return (
    <AppContext.Provider
      value={{
        selectedLocation,
        updateSelectedLocation,
        pageSeoLocation,
        setPageSeoLocation,
        selectedCity,
        radiusKm,
        setRadiusKm,
        currentAddress,
        setCurrentAddress,
        isLocationPopupOpen,
        setIsLocationPopupOpen,
        merchant,
        isAuthPopupOpen,
        setIsAuthPopupOpen,
        pendingAuthRoute,
        setPendingAuthRoute,
        isReviewPopupOpen,
        reviewPopupVehicleId,
        openReviewPopup,
        closeReviewPopup,
        requireMerchantAuth,
        completeMerchantAuth,
        logoutMerchant,
        vehicles,
        googleBusinesses,
        googleStatus,
        vehiclesLoading,
        dbVehicleTypes,
        refreshLocationTempos,
        vehicleTypes,
        refreshVehicleTypes,
        siteSettings,
        siteSettingsLoaded,
        siteName,
        refreshSiteSettings,
        myVehicles,
        reviews,
        reviewRefreshTick,
        refreshReviews,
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

export { useAppContext };
