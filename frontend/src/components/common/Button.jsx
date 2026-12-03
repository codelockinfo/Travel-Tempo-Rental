export function Button({
  children,
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}) {
  const variants = {
    primary: 'bg-[#FFB900] text-[#111111] hover:bg-[#E0A200]',
    secondary: 'bg-[#111111] text-white hover:bg-neutral-800',
    outline: 'border border-gray-300 bg-white text-[#111111] hover:bg-gray-50',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
