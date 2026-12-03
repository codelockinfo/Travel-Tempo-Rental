export function VehicleCategoryCard({ label, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
        active
          ? 'border-primary bg-primary text-secondary'
          : 'border-border-light bg-white text-gray-700 hover:border-secondary'
      }`}
    >
      {label}
    </button>
  );
}
