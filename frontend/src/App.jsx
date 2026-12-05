import { useEffect } from 'react';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppRoutes } from './routes/AppRoutes';
import { FirstLoadLoader } from './components/common/FirstLoadLoader';
import { ScrollToTop } from './components/common/ScrollToTop';
import { SiteRuntimeInjector } from './components/common/SiteRuntimeInjector';
import { isFlutterWebView } from './utils/nativeBridge';

function NativeAppBridgeSetup() {
  const navigate = useNavigate();

  useEffect(() => {
    window.navigateSpa = (path) => navigate(path || '/');
    if (isFlutterWebView() && document.body) {
      document.body.classList.add('in-app-webview');
    }
    return () => {
      if (window.navigateSpa) {
        delete window.navigateSpa;
      }
    };
  }, [navigate]);

  return null;
}

function App() {
  return (
    <AppProvider>
      <FirstLoadLoader />
      <BrowserRouter>
        <NativeAppBridgeSetup />
        <SiteRuntimeInjector />
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
