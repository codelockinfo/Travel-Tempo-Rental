import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppRoutes } from './routes/AppRoutes';
import { FirstLoadLoader } from './components/common/FirstLoadLoader';
import { ScrollToTop } from './components/common/ScrollToTop';
import { SiteRuntimeInjector } from './components/common/SiteRuntimeInjector';

function App() {
  return (
    <AppProvider>
      <FirstLoadLoader />
      <BrowserRouter>
        <ScrollToTop />
        <SiteRuntimeInjector />
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
