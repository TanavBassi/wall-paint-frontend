import { Info } from 'lucide-react';
import { cx } from '../lib/cx';
import { useSettings } from '../queries';

const FALLBACK =
  'Colours are a digital preview. The real result can look different depending on lighting, your screen and the texture of the wall.';

/** The notice that real results may vary. An admin can change the text. */
export function Disclaimer({ className }: { className?: string }) {
  const { data } = useSettings();
  return (
    <p className={cx('text-muted flex items-start gap-2 text-sm', className)}>
      <Info size={16} aria-hidden className="mt-0.5 shrink-0" />
      {data?.disclaimer ?? FALLBACK}
    </p>
  );
}
