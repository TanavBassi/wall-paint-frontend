import type { ReactNode } from 'react';

export function PageHeader({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl">{title}</h1>
        {text && <p className="text-muted mt-1 max-w-prose">{text}</p>}
      </div>
      {action}
    </header>
  );
}
