import { Truck } from 'lucide-react';

export function EmptyState({ title, description, action = null, icon = null }) {
  return (
    <div className="rounded-2xl border border-dashed border-border-light bg-white px-5 py-8 text-center">
      <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-secondary">
        {icon || <Truck size={22} />}
      </div>
      <h3 className="mb-1 text-[15px] font-bold text-secondary">{title}</h3>
      {description && <p className="mb-4 text-xs text-muted">{description}</p>}
      {action}
    </div>
  );
}
