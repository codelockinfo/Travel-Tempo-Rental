import { Loader2 } from 'lucide-react';

export function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-6 text-sm text-gray-600">
      <Loader2 className="h-5 w-5 animate-spin text-[#FFB900]" />
      <span>{label}</span>
    </div>
  );
}
