import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppRoutes } from './routes/AppRoutes';
import { SiteRuntimeInjector } from './components/common/SiteRuntimeInjector';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <SiteRuntimeInjector />
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
