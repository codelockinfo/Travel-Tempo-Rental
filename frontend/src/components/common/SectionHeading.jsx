import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SectionHeading({ title, subtitle = '', actionLabel = '', actionTo = '' }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3 lg:mb-5">
      <div>
        <h2 className="text-lg font-bold leading-tight tracking-tight text-secondary lg:text-[28px] xl:text-[32px]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-xs text-muted lg:text-sm">{subtitle}</p>
        )}
      </div>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-secondary hover:underline lg:text-sm"
        >
          <span>{actionLabel}</span>
          <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}
