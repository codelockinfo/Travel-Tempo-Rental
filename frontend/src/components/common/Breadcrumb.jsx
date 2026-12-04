import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export function Breadcrumb({ items = [], dark = false, alwaysVisible = false }) {
  return (
    <nav
      className={`${alwaysVisible ? 'mb-2.5 flex' : 'mb-4 hidden lg:flex'} items-center gap-2 text-xs ${
        dark ? 'text-gray-400' : 'text-muted'
      }`}
      aria-label="Breadcrumb"
    >
      <Link to={ROUTES.HOME} className={dark ? 'transition hover:text-white' : 'hover:text-secondary'}>
        Home
      </Link>
      {items.map((item, index) => (
        <span key={item.label} className="inline-flex items-center gap-2">
          <ChevronRight size={14} />
          {item.to && index < items.length - 1 ? (
            <Link to={item.to} className={dark ? 'transition hover:text-white' : 'hover:text-secondary'}>
              {item.label}
            </Link>
          ) : (
            <span className={`font-semibold ${dark ? 'text-white' : 'text-secondary'}`}>
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
