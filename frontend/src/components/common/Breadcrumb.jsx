import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export function Breadcrumb({ items = [] }) {
  return (
    <nav className="mb-4 hidden items-center gap-2 text-xs text-muted lg:flex" aria-label="Breadcrumb">
      <Link to={ROUTES.HOME} className="hover:text-secondary">Home</Link>
      {items.map((item, index) => (
        <span key={item.label} className="inline-flex items-center gap-2">
          <ChevronRight size={14} />
          {item.to && index < items.length - 1 ? (
            <Link to={item.to} className="hover:text-secondary">{item.label}</Link>
          ) : (
            <span className="font-semibold text-secondary">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
