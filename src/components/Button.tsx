import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cx } from '../lib/cx';

const VARIANTS = {
  primary:
    'bg-linear-to-b from-brand-600 to-brand-700 text-white shadow-md shadow-brand-700/25 hover:from-brand-700 hover:to-brand-800',
  light: 'bg-white text-brand-700 hover:bg-brand-50',
  outline:
    'border border-line bg-white/70 hover:border-brand-300 hover:bg-white',
  ghost: 'hover:bg-brand-600/10',
  danger: 'bg-danger text-white hover:brightness-90',
};
const SIZES = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4.5',
  icon: 'size-10 shrink-0',
};

interface Look {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
}

const look = ({ variant = 'primary', size = 'md' }: Look, extra?: string) =>
  cx(
    'rounded-control inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-55',
    VARIANTS[variant],
    SIZES[size],
    extra,
  );

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, Look {
  /** Shows a spinner and switches the button off, so a double click sends one request. */
  loading?: boolean;
  children?: ReactNode;
}

export function Button({
  variant,
  size,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={look({ variant, size }, className)}
      {...rest}
    >
      {loading && (
        <LoaderCircle size={18} className="animate-spin" aria-hidden />
      )}
      {children}
    </button>
  );
}

/** Looks like a button, but opens a page. */
export function ButtonLink({
  variant,
  size,
  className,
  ...rest
}: LinkProps & Look & { className?: string }) {
  return <Link className={look({ variant, size }, className)} {...rest} />;
}
