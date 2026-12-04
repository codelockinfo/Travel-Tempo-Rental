import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SectionHeading({
  title,
  subtitle = '',
  actionLabel = '',
  actionTo = '',
  onAction = null,
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-bold text-secondary">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      </div>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap border-0 bg-transparent p-0 text-xs font-semibold text-secondary hover:underline"
        >
          <span>{actionLabel}</span>
          <ArrowRight size={14} />
        </button>
      ) : (
        actionLabel &&
        actionTo && (
          <Link
            to={actionTo}
            className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-secondary hover:underline"
          >
            <span>{actionLabel}</span>
            <ArrowRight size={14} />
          </Link>
        )
      )}
    </div>
  );
}
