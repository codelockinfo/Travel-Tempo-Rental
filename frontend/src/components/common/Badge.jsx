const VARIANT_CLASSES = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-muted',
  yellow: 'bg-primary/15 text-secondary',
};

export function Badge({ children, variant = 'yellow', icon = null }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.yellow
      }`}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}
