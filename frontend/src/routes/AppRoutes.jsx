import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { Home } from '../pages/Home/Home';
import { NearbyTempos } from '../pages/NearbyTempos/NearbyTempos';
import { TempoDetails } from '../pages/TempoDetails/TempoDetails';
import { GooglePlaceDetails } from '../pages/GooglePlaceDetails/GooglePlaceDetails';
import { AddTempo } from '../pages/AddTempo/AddTempo';
import { MyVehicles } from '../pages/MyVehicles/MyVehicles';
import { Settings } from '../pages/Settings/Settings';
import { PrivacyPolicy } from '../pages/PrivacyPolicy/PrivacyPolicy';
import { TermsConditions } from '../pages/TermsConditions/TermsConditions';
import { About } from '../pages/About/About';
import { Contact } from '../pages/Contact/Contact';
import { Blogs } from '../pages/Blogs/Blogs';
import { AdminLogin } from '../pages/Admin/AdminLogin';
import { AdminDashboard } from '../pages/Admin/AdminDashboard';
import { AdminMerchants } from '../pages/Admin/AdminMerchants';
import { AdminMerchantView } from '../pages/Admin/AdminMerchantView';
import { AdminVehicleTypes } from '../pages/Admin/AdminVehicleTypes';
import { AdminLocations } from '../pages/Admin/AdminLocations';
import { AdminInquiries } from '../pages/Admin/AdminInquiries';
import { AdminReviews } from '../pages/Admin/AdminReviews';
import { AdminBlogs } from '../pages/Admin/AdminBlogs';
import { AdminBlogEditor } from '../pages/Admin/AdminBlogEditor';
import { AdminSettings } from '../pages/Admin/AdminSettings';
import { DynamicSeoDispatcher } from '../components/seo/DynamicSeoDispatcher';

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<Home />} />
      <Route path={ROUTES.NEARBY_TEMPOS} element={<NearbyTempos />} />
      <Route path={ROUTES.TEMPO_DETAILS} element={<TempoDetails />} />
      <Route path={ROUTES.GOOGLE_PLACE_DETAILS} element={<GooglePlaceDetails />} />
      <Route path={ROUTES.ADD_TEMPO} element={<AddTempo />} />
      <Route path={ROUTES.MY_VEHICLES} element={<MyVehicles />} />
      <Route path={ROUTES.SETTINGS} element={<Settings />} />
      <Route path={ROUTES.PRIVACY_POLICY} element={<PrivacyPolicy />} />
      <Route path={ROUTES.TERMS_CONDITIONS} element={<TermsConditions />} />
      <Route path={ROUTES.ABOUT} element={<About />} />
      <Route path={ROUTES.CONTACT} element={<Contact />} />
      <Route path={ROUTES.BLOGS} element={<Blogs />} />
      <Route path="/blog" element={<Navigate to={ROUTES.BLOGS} replace />} />
      <Route path={ROUTES.BLOG_DETAIL} element={<Blogs />} />

      {/* Admin Routes */}
      <Route path={ROUTES.ADMIN_ROOT} element={<Navigate to={ROUTES.ADMIN_LOGIN} replace />} />
      <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLogin />} />
      <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
      <Route path={ROUTES.ADMIN_MERCHANTS} element={<AdminMerchants />} />
      <Route path={ROUTES.ADMIN_MERCHANT_DETAIL} element={<AdminMerchantView />} />
      <Route path={ROUTES.ADMIN_VEHICLE_TYPES} element={<AdminVehicleTypes />} />
      <Route path={ROUTES.ADMIN_LOCATIONS} element={<AdminLocations />} />
      <Route path={ROUTES.ADMIN_INQUIRIES} element={<AdminInquiries />} />
      <Route path={ROUTES.ADMIN_REVIEWS} element={<AdminReviews />} />
      <Route path={ROUTES.ADMIN_BLOGS} element={<AdminBlogs />} />
      <Route path={ROUTES.ADMIN_BLOG_NEW} element={<AdminBlogEditor />} />
      <Route path={ROUTES.ADMIN_BLOG_EDIT} element={<AdminBlogEditor />} />
      <Route path={ROUTES.ADMIN_SETTINGS} element={<AdminSettings />} />

      {/* Dynamic Location & Vehicle SEO Dispatcher */}
      <Route path="*" element={<DynamicSeoDispatcher />} />
    </Routes>
  );
}
