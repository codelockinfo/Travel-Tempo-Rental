export function InputField({ label, id, error, className = '', ...props }) {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-[#111111]">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-gray-400 focus:border-[#FFB900] focus:outline-none ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
