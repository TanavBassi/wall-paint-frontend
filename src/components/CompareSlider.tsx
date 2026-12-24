import { MoveHorizontal } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { cx } from '../lib/cx';

/** Two pictures on top of each other, with a line to drag. The arrow keys move it too. */
export function CompareSlider({
  before,
  after,
  start = 50,
  className,
}: {
  before: ReactNode;
  after: ReactNode;
  start?: number;
  className?: string;
}) {
  const [at, setAt] = useState(start);
  return (
    <div className={cx('group relative overflow-hidden', className)}>
      <div className="absolute inset-0">{after}</div>
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}
      >
        {before}
      </div>
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow"
        style={{ left: `${at}%` }}
      >
        <span className="text-brand-700 group-has-focus-visible:outline-brand-400 absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-white shadow-lg group-has-focus-visible:outline-3">
          <MoveHorizontal size={20} />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={at}
        aria-label="Compare before and after"
        aria-valuetext={`${at}% before`}
        onChange={(e) => setAt(Number(e.target.value))}
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  );
}
