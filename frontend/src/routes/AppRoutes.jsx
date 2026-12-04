import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { Home } from '../pages/Home/Home';
import { NearbyTempos } from '../pages/NearbyTempos/NearbyTempos';
import { TempoDetails } from '../pages/TempoDetails/TempoDetails';
import { SearchFilter } from '../pages/SearchFilter/SearchFilter';
import { AddTempo } from '../pages/AddTempo/AddTempo';
import { MyVehicles } from '../pages/MyVehicles/MyVehicles';
import { Reviews } from '../pages/Reviews/Reviews';
import { Settings } from '../pages/Settings/Settings';
import { PrivacyPolicy } from '../pages/PrivacyPolicy/PrivacyPolicy';
import { TermsConditions } from '../pages/TermsConditions/TermsConditions';
import { About } from '../pages/About/About';
import { Contact } from '../pages/Contact/Contact';
import { AdminLogin } from '../pages/Admin/AdminLogin';
import { AdminDashboard } from '../pages/Admin/AdminDashboard';
import { AdminMerchants } from '../pages/Admin/AdminMerchants';
import { AdminMerchantView } from '../pages/Admin/AdminMerchantView';
import { AdminVehicleTypes } from '../pages/Admin/AdminVehicleTypes';
import { AdminInquiries } from '../pages/Admin/AdminInquiries';
import { AdminSettings } from '../pages/Admin/AdminSettings';

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<Home />} />
      <Route path={ROUTES.NEARBY_TEMPOS} element={<NearbyTempos />} />
      <Route path={ROUTES.TEMPO_DETAILS} element={<TempoDetails />} />
      <Route path={ROUTES.SEARCH_FILTER} element={<SearchFilter />} />
      <Route path={ROUTES.ADD_TEMPO} element={<AddTempo />} />
      <Route path={ROUTES.MY_VEHICLES} element={<MyVehicles />} />
      <Route path={ROUTES.REVIEWS} element={<Reviews />} />
      <Route path={ROUTES.ADD_REVIEW} element={<Reviews />} />
      <Route path={ROUTES.SETTINGS} element={<Settings />} />
      <Route path={ROUTES.PRIVACY_POLICY} element={<PrivacyPolicy />} />
      <Route path={ROUTES.TERMS_CONDITIONS} element={<TermsConditions />} />
      <Route path={ROUTES.ABOUT} element={<About />} />
      <Route path={ROUTES.CONTACT} element={<Contact />} />

      {/* Admin Routes */}
      <Route path={ROUTES.ADMIN_ROOT} element={<Navigate to={ROUTES.ADMIN_LOGIN} replace />} />
      <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLogin />} />
      <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
      <Route path={ROUTES.ADMIN_MERCHANTS} element={<AdminMerchants />} />
      <Route path={ROUTES.ADMIN_MERCHANT_DETAIL} element={<AdminMerchantView />} />
      <Route path={ROUTES.ADMIN_VEHICLE_TYPES} element={<AdminVehicleTypes />} />
      <Route path={ROUTES.ADMIN_INQUIRIES} element={<AdminInquiries />} />
      <Route path={ROUTES.ADMIN_SETTINGS} element={<AdminSettings />} />

      <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
    </Routes>
  );
}
