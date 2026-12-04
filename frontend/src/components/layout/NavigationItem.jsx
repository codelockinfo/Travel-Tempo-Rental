import { NavLink } from 'react-router-dom';

export function getMobileNavItemClass(isActive) {
  return `relative flex h-[54px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-[22px] border-0 px-1 text-[11px] leading-none outline-none transition-all duration-150 focus:outline-none focus-visible:outline-none active:scale-95 ${
    isActive
      ? 'bg-[#FFB900]/15 font-bold text-secondary'
      : 'bg-transparent font-medium text-gray-700 hover:bg-gray-100/80'
  }`;
}

export function NavigationItem({ to, label, icon, end = false }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => getMobileNavItemClass(isActive)}>
      {({ isActive }) => (
        <>
          <span className={isActive ? 'text-secondary' : 'text-gray-700'}>{icon}</span>
          <span className="truncate">{label}</span>
        </>
      )}
    </NavLink>
  );
}
