import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export function Select({
  label,
  id,
  name,
  options = [],
  value,
  onChange,
  icon = null,
  error = '',
  required = false,
  placeholder = 'Select an option',
  disabled = false,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string'
      ? { value: opt, label: opt }
      : { value: opt.value, label: opt.label }
  );

  const selectedOption = normalizedOptions.find(
    (opt) => String(opt.value) === String(value)
  );

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSelect = (optValue) => {
    setOpen(false);
    onChange?.({ target: { value: optValue, id, name } });
  };

  return (
    <div className="mb-3.5 flex flex-col gap-1.5" ref={containerRef}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-secondary">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 inline-flex -translate-y-1/2 text-muted">
            {icon}
          </span>
        )}
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-[1.5px] bg-white py-2.5 pr-3.5 text-left text-[13px] transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
              : open
              ? 'border-primary ring-2 ring-primary/20'
              : 'border-border-light hover:border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20'
          } ${icon ? 'pl-10' : 'pl-3.5'} ${className}`}
        >
          <span className={`truncate ${selectedOption ? 'text-secondary' : 'text-muted'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown
            size={16}
            className={`shrink-0 text-muted transition-transform duration-200 ${
              open ? 'rotate-180 text-secondary' : ''
            }`}
          />
        </button>

        {open && (
          <div
            role="listbox"
            className="absolute left-0 right-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-2xl border border-border-light bg-white p-1.5 shadow-xl"
          >
            {normalizedOptions.length === 0 ? (
              <div className="px-3 py-2 text-xs text-muted">No options available</div>
            ) : (
              normalizedOptions.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-0 px-3 py-2 text-left text-[13px] transition-colors ${
                      isSelected
                        ? 'bg-primary/20 font-semibold text-secondary'
                        : 'bg-transparent font-normal text-secondary hover:bg-primary/10'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check size={14} className="shrink-0 text-primary-hover" />}
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>
      {error && <span className="text-[11px] font-medium text-red-600">{error}</span>}
    </div>
  );
}
