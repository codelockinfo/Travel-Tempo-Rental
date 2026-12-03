import { Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';

export function SplashScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-between bg-[#FFB900] px-6 py-12 text-[#111111]">
      <div />
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#111111] text-[#FFB900] shadow-lg">
          <Truck className="h-10 w-10" />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">{APP_CONFIG.appName}</h1>
        <p className="mt-1 text-sm font-medium text-[#111111]/80">{APP_CONFIG.tagline}</p>
      </div>
      <div className="w-full max-w-xs space-y-2">
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => navigate(ROUTES.ONBOARDING)}
        >
          Get Started
        </Button>
      </div>
    </div>
  );
}
