import { CloudOff, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';
import { Glass } from './Glass';

/** Shown when a list has nothing in it yet. Says what to do next. */
export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <Glass className="flex flex-col items-center px-6 py-12 text-center">
      <span className="bg-brand-100 text-brand-700 mb-4 grid size-14 place-items-center rounded-2xl">
        <Icon size={26} aria-hidden />
      </span>
      <h2 className="text-lg">{title}</h2>
      <p className="text-muted mt-1 mb-5 max-w-md">{text}</p>
      {action}
    </Glass>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div role="alert">
      <EmptyState
        icon={CloudOff}
        title="This did not load"
        text={message}
        action={<Button onClick={onRetry}>Try again</Button>}
      />
    </div>
  );
}
