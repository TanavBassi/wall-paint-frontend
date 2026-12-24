import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router';
import { cx } from '../lib/cx';

const TONES = {
  purple: ['bg-brand-100/80', 'text-brand-700'],
  orange: ['bg-orange-100/70', 'text-orange-700'],
  pink: ['bg-pink-100/70', 'text-pink-700'],
  green: ['bg-emerald-100/70', 'text-emerald-700'],
};

export function StatCard({
  icon: Icon,
  tone,
  value,
  label,
  to,
}: {
  icon: LucideIcon;
  tone: keyof typeof TONES;
  value: string | number;
  label: string;
  to?: string;
}) {
  const [surface, ink] = TONES[tone];
  const className = cx(
    'rounded-card block border border-white/80 p-5 backdrop-blur-xl',
    surface,
  );
  const content = (
    <>
      <Icon size={26} aria-hidden className={ink} />
      <p className="mt-3 text-2xl font-bold">{value}</p>
      <p className="text-sm font-medium">{label}</p>
    </>
  );
  return to ? (
    <Link to={to} className={cx(className, 'transition hover:brightness-97')}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
