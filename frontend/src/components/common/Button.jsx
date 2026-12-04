import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary: 'bg-primary text-secondary hover:bg-primary-hover border-transparent',
  secondary: 'bg-secondary text-white hover:bg-neutral-800 border-transparent',
  outline: 'bg-white text-secondary border-border-light hover:border-secondary',
  danger: 'bg-red-100 text-red-600 border-red-200 hover:bg-red-600 hover:text-white',
};

const SIZE_CLASSES = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-[42px] px-[18px] text-[13px]',
  lg: 'h-12 px-6 text-[15px]',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  icon = null,
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] font-semibold whitespace-nowrap transition active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : icon}
      <span className="inline-flex items-center justify-center gap-1.5">{children}</span>
    </button>
  );
}
