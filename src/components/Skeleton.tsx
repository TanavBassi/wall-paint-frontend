import type { ReactNode } from 'react';
import { cx } from '../lib/cx';
import { Glass } from './Glass';

/** One grey-purple block that stands where content will appear. */
export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cx('skeleton', className)} />
);

/** Tells screen readers that something is loading. */
export const Loading = ({ children }: { children: ReactNode }) => (
  <div role="status">
    <span className="sr-only">Loading…</span>
    {children}
  </div>
);

const times = (count: number, draw: (index: number) => ReactNode) =>
  Array.from({ length: count }, (_, index) => draw(index));

export const CardGridSkeleton = ({
  count = 6,
  tall = true,
}: {
  count?: number;
  tall?: boolean;
}) => (
  <Loading>
    <div className="card-grid">
      {times(count, (i) => (
        <Glass key={i} className="p-3">
          <Skeleton className={tall ? 'aspect-4/3' : 'h-28'} />
          <Skeleton className="mt-3 h-4 w-2/3" />
          <Skeleton className="mt-2 h-3 w-1/3" />
        </Glass>
      ))}
    </div>
  </Loading>
);

export const TableSkeleton = ({ rows = 8 }: { rows?: number }) => (
  <Loading>
    <Glass className="space-y-4">
      {times(rows, (i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </Glass>
  </Loading>
);

export const FormSkeleton = ({ fields = 4 }: { fields?: number }) => (
  <Loading>
    <Glass className="max-w-2xl space-y-5">
      {times(fields, (i) => (
        <div key={i}>
          <Skeleton className="mb-2 h-4 w-32" />
          <Skeleton className="h-11" />
        </div>
      ))}
    </Glass>
  </Loading>
);

const StatsSkeleton = () => (
  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
    {times(4, (i) => (
      <Glass key={i}>
        <Skeleton className="size-8" />
        <Skeleton className="mt-4 h-7 w-14" />
        <Skeleton className="mt-2 h-4 w-24" />
      </Glass>
    ))}
  </div>
);

/** The page title, with the page's own skeleton under it. */
export const PageSkeleton = ({ children }: { children: ReactNode }) => (
  <Loading>
    <Skeleton className="mb-2 h-8 w-56" />
    <Skeleton className="mb-7 h-4 w-72 max-w-full" />
    {children}
  </Loading>
);

export const DashboardSkeleton = () => (
  <PageSkeleton>
    <Skeleton className="rounded-card mb-6 h-64" />
    <StatsSkeleton />
    <Skeleton className="mt-8 mb-4 h-6 w-40" />
    <CardGridSkeleton count={3} />
  </PageSkeleton>
);

export const AnalyticsSkeleton = () => (
  <Loading>
    <StatsSkeleton />
    <Skeleton className="rounded-card mt-6 h-80" />
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <Skeleton className="rounded-card h-56" />
      <Skeleton className="rounded-card h-56" />
    </div>
  </Loading>
);

export const AuthSkeleton = () => (
  <Loading>
    <div className="grid min-h-dvh lg:grid-cols-2">
      <Skeleton className="hidden rounded-none rounded-r-[5rem] lg:block" />
      <div className="mx-auto w-full max-w-sm space-y-5 self-center p-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    </div>
  </Loading>
);

export const StudioSkeleton = () => (
  <Loading>
    <div className="flex h-dvh flex-col gap-3 p-3">
      <Skeleton className="h-14" />
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[1fr_21rem]">
        <Skeleton className="rounded-card h-full" />
        <Skeleton className="rounded-card h-full" />
      </div>
    </div>
  </Loading>
);

/** The menu at the side and an empty page, while we check who is logged in. */
export const ShellSkeleton = () => (
  <Loading>
    <div className="flex min-h-dvh gap-6 p-4">
      <Skeleton className="rounded-card hidden w-60 lg:block" />
      <div className="flex-1 pt-4">
        <DashboardSkeleton />
      </div>
    </div>
  </Loading>
);
