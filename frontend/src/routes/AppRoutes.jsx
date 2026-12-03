import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { SplashScreen } from '../pages/SplashScreen/SplashScreen';
import { Onboarding } from '../pages/Onboarding/Onboarding';
import { Home } from '../pages/Home/Home';
import { NearbyTempos } from '../pages/NearbyTempos/NearbyTempos';
import { TempoDetails } from '../pages/TempoDetails/TempoDetails';
import { SearchFilter } from '../pages/SearchFilter/SearchFilter';
import { AddReview } from '../pages/AddReview/AddReview';
import { AddTempo } from '../pages/AddTempo/AddTempo';
import { MyVehicles } from '../pages/MyVehicles/MyVehicles';
import { Settings } from '../pages/Settings/Settings';

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.SPLASH} element={<SplashScreen />} />
      <Route path={ROUTES.ONBOARDING} element={<Onboarding />} />
      <Route path={ROUTES.HOME} element={<Home />} />
      <Route path={ROUTES.NEARBY_TEMPOS} element={<NearbyTempos />} />
      <Route path={ROUTES.TEMPO_DETAILS} element={<TempoDetails />} />
      <Route path={ROUTES.SEARCH_FILTER} element={<SearchFilter />} />
      <Route path={ROUTES.ADD_REVIEW} element={<AddReview />} />
      <Route path={ROUTES.ADD_TEMPO} element={<AddTempo />} />
      <Route path={ROUTES.MY_VEHICLES} element={<MyVehicles />} />
      <Route path={ROUTES.SETTINGS} element={<Settings />} />
      <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
    </Routes>
  );
}
