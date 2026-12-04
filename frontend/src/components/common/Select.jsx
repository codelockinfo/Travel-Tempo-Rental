import { ChevronDown } from 'lucide-react';
import { Dropdown } from './Dropdown';

export function Select({
  label,
  id,
  name,
  value,
  options = [],
  icon = null,
  error = '',
  placeholder = 'Select an option',
  disabled = false,
  className = '',
  onChange,
}) {
  return (
    <div className="mb-3.5 flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-secondary">
          {label}
        </label>
      )}
      <Dropdown
        id={id}
        value={value}
        options={options}
        disabled={disabled}
        menuTitle={label}
        onChange={(nextValue) =>
          onChange?.({
            target: {
              value: nextValue,
              id,
              name,
            },
          })
        }
        renderTrigger={({ isOpen, selectedOption, triggerProps }) => (
          <button
            {...triggerProps}
            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-[1.5px] bg-white py-2.5 pr-3.5 text-left text-[13px] transition focus:outline-none ${
              icon ? 'pl-10' : 'pl-3.5'
            } ${
              isOpen
                ? 'border-primary ring-2 ring-primary/25'
                : 'border-border-light hover:border-primary/60 focus:border-primary focus:ring-2 focus:ring-primary/20'
            } ${disabled ? 'cursor-not-allowed opacity-60' : ''} ${className}`}
          >
            {icon && (
              <span
                className={`pointer-events-none absolute left-3.5 inline-flex transition-colors ${
                  isOpen ? 'text-primary-hover' : 'text-muted'
                }`}
              >
                {icon}
              </span>
            )}
            <span
              className={`truncate font-medium ${
                selectedOption ? 'text-secondary' : 'text-muted'
              }`}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <ChevronDown
              size={16}
              className={`shrink-0 transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-secondary' : 'text-muted'
              }`}
            />
          </button>
        )}
      />
      {error && <span className="text-[11px] font-medium text-red-600">{error}</span>}
    </div>
  );
}
