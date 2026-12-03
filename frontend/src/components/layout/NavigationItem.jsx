import { NavLink } from 'react-router-dom';

export function NavigationItem({ to, label, icon, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex h-full flex-col items-center justify-center gap-0.5 text-[11px] ${
          isActive ? 'font-semibold text-primary' : 'font-medium text-gray-500'
        }`
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}
