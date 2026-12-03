import { MapPin, PhoneCall, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { ROUTES } from '../../constants/routes';

export function Onboarding() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-between bg-white px-6 py-10">
      <div className="space-y-6">
        <span className="inline-block rounded-full bg-[#FFB900]/20 px-3 py-1 text-xs font-bold text-[#111111]">
          Welcome to Happy Traveller
        </span>
        <h1 className="text-2xl font-extrabold text-[#111111]">
          Find &amp; Book Tempos Near You in Minutes
        </h1>
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl bg-[#F5F5F5] p-4">
            <MapPin className="mt-0.5 h-5 w-5 text-[#FFB900]" />
            <div>
              <h3 className="text-sm font-bold text-[#111111]">Nearby Tempos</h3>
              <p className="text-xs text-gray-600">Discover tempo travellers and goods tempos across Surat.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl bg-[#F5F5F5] p-4">
            <PhoneCall className="mt-0.5 h-5 w-5 text-[#FFB900]" />
            <div>
              <h3 className="text-sm font-bold text-[#111111]">Direct Owner Call</h3>
              <p className="text-xs text-gray-600">Connect directly with tempo owners with zero middlemen.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl bg-[#F5F5F5] p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-[#FFB900]" />
            <div>
              <h3 className="text-sm font-bold text-[#111111]">List Your Vehicle</h3>
              <p className="text-xs text-gray-600">Manage your own tempos and receive customer reviews.</p>
            </div>
          </div>
        </div>
      </div>

      <Button className="w-full" onClick={() => navigate(ROUTES.HOME)}>
        Continue to Home
      </Button>
    </div>
  );
}
