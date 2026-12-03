const VARIANT_CLASSES = {
  default: 'bg-gray-100 text-secondary hover:bg-gray-200',
  yellow: 'bg-primary text-secondary hover:bg-primary-hover',
  dark: 'bg-white/15 text-white hover:bg-white/25',
  glass: 'bg-white/95 text-secondary shadow-sm hover:bg-white',
};

export function IconButton({
  icon,
  variant = 'default',
  ariaLabel,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={ariaLabel}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-0 transition cursor-pointer ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default
      } ${className}`}
      {...props}
    >
      {icon}
    </button>
  );
}
