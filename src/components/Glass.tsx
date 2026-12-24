import type { HTMLAttributes } from 'react';
import { cx } from '../lib/cx';

/** The glass card used on every page. */
export function Glass({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('glass rounded-card p-5', className)} {...rest} />;
}
