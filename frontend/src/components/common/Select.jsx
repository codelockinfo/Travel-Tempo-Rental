export function Select({
  label,
  id,
  options = [],
  icon = null,
  error = '',
  className = '',
  ...props
}) {
  return (
    <div className="mb-3.5 flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-secondary">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 inline-flex text-muted">
            {icon}
          </span>
        )}
        <select
          id={id}
          className={`w-full rounded-xl border-[1.5px] border-border-light bg-white py-2.5 pr-3.5 text-[13px] text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 ${
            icon ? 'pl-10' : 'pl-3.5'
          } ${className}`}
          {...props}
        >
          {options.map((opt) => {
            const value = typeof opt === 'string' ? opt : opt.value;
            const text = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
      </div>
      {error && <span className="text-[11px] font-medium text-red-600">{error}</span>}
    </div>
  );
}
