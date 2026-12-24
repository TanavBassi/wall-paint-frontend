import { useEffect, useRef, useState } from 'react';
import { cx } from '../lib/cx';
import { usePhotoFile } from '../queries';
import { Skeleton } from './Skeleton';

/** A private room photo. It is loaded with the login token, once it comes into view. */
export function PhotoImage({
  id,
  alt,
  className,
}: {
  id: string;
  alt: string;
  className?: string;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [url, setUrl] = useState<string>();
  const { data, isError } = usePhotoFile(id, seen);

  useEffect(() => {
    if (!holder.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setSeen(true),
      { rootMargin: '200px' },
    );
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!data) return;
    const address = URL.createObjectURL(data);
    setUrl(address);
    return () => URL.revokeObjectURL(address);
  }, [data]);

  return (
    <div ref={holder} className={cx('overflow-hidden', className)}>
      {url ? (
        <img src={url} alt={alt} className="size-full object-cover" />
      ) : isError ? (
        <p className="bg-brand-100 text-muted grid size-full place-items-center p-3 text-center text-sm">
          This photo did not load
        </p>
      ) : (
        <Skeleton className="size-full rounded-none" />
      )}
    </div>
  );
}
