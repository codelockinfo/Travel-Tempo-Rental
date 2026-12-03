export function Textarea({ label, id, error = '', className = '', ...props }) {
  return (
    <div className="mb-3.5 flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-secondary">
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={`min-h-[100px] w-full resize-y rounded-xl border-[1.5px] border-border-light bg-white px-3.5 py-2.5 text-[13px] text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 ${className}`}
        {...props}
      />
      {error && <span className="text-[11px] font-medium text-red-600">{error}</span>}
    </div>
  );
}
