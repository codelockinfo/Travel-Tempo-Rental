export function Textarea({
  label,
  id,
  error = '',
  required = false,
  className = '',
  ...props
}) {
  return (
    <div className="mb-3.5 flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-secondary">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      <textarea
        id={id}
        required={required}
        className={`min-h-[100px] w-full resize-y rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-[13px] text-secondary transition focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
            : 'border-border-light focus:border-primary focus:ring-primary/20'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-[11px] font-medium text-red-600">{error}</span>}
    </div>
  );
}
