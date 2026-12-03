import { createContext, useContext, useState } from 'react';
import { APP_CONFIG } from '../constants/appConfig';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState(APP_CONFIG.defaultCity);

  return (
    <AppContext.Provider value={{ selectedCity, setSelectedCity }}>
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
