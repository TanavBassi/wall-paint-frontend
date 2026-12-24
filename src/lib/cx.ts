/** Joins class names and skips the empty ones: cx('a', active && 'b'). */
export const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(' ');
