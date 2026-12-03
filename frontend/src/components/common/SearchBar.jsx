import { Search, SlidersHorizontal } from 'lucide-react';

export function SearchBar({
  value,
  onChange,
  onSubmit,
  onFilterClick,
  placeholder = 'Search tempo near you...',
  readOnly = false,
  onClick,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form
      className="flex items-center gap-2.5 rounded-full border border-border-light bg-white px-3.5 py-2 shadow-sm"
      onSubmit={handleSubmit}
      onClick={onClick}
    >
      <Search size={18} className="shrink-0 text-muted" />
      <input
        type="text"
        className="w-full flex-1 border-0 bg-transparent text-[13px] text-secondary placeholder:text-muted focus:outline-none"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
      />
      {onFilterClick && (
        <button
          type="button"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-secondary hover:bg-gray-200 cursor-pointer"
          aria-label="Open filters"
          onClick={(e) => {
            e.stopPropagation();
            onFilterClick();
          }}
        >
          <SlidersHorizontal size={15} />
        </button>
      )}
    </form>
  );
}
