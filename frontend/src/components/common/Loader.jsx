import { Loader2 } from 'lucide-react';

export function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 px-4 py-8 text-[13px] text-muted">
      <Loader2 size={20} className="animate-spin text-primary" />
      <span>{label}</span>
    </div>
  );
}
