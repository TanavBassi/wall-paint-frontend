import { useId } from 'react';
import { api } from '../api';
import type { Pattern } from '../api/types';
import { cx } from '../lib/cx';
import { PATTERN_PATHS, TILE } from '../lib/patterns';

/** A small piece of wall with the pattern on it. */
export function PatternSwatch({
  pattern,
  className,
}: {
  pattern: Pick<Pattern, 'shape' | 'color1' | 'color2' | 'scale'> & {
    imageUrl?: string | null;
  };
  className?: string;
}) {
  const id = useId();
  const { shape, color1, color2, scale, imageUrl } = pattern;
  if (shape === 'image') {
    const src = imageUrl && api.patterns.imageSrc({ imageUrl });
    return src ? (
      // The editor loads the same picture for its canvas, which needs crossOrigin.
      <img
        src={src}
        alt=""
        crossOrigin="anonymous"
        loading="lazy"
        className={cx('object-cover', className)}
      />
    ) : (
      <div
        className={cx(
          'bg-brand-100 text-muted grid place-items-center text-xs',
          className,
        )}
      >
        No picture yet
      </div>
    );
  }
  return (
    <svg aria-hidden className={className}>
      <defs>
        <pattern
          id={id}
          width={TILE}
          height={TILE}
          patternUnits="userSpaceOnUse"
          patternTransform={`scale(${scale * 0.8})`}
        >
          <rect width={TILE} height={TILE} fill={color1} />
          <path d={PATTERN_PATHS[shape]} fill={color2} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
