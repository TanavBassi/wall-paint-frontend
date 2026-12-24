import { Bookmark, Clock, Image, Star } from 'lucide-react';
import { useState } from 'react';
import { Segmented } from '../../components/Field';
import { Glass } from '../../components/Glass';
import { LineChart } from '../../components/LineChart';
import { PageHeader } from '../../components/PageHeader';
import { QueryView } from '../../components/QueryView';
import { AnalyticsSkeleton } from '../../components/Skeleton';
import { StatCard } from '../../components/StatCard';
import { formatDateTime, formatDuration, plural } from '../../lib/format';
import { useAnalytics } from '../../queries';

const RANGES = [7, 14, 30, 90];

/** One row of a small bar chart: name, bar, number. */
function BarRow({
  name,
  value,
  max,
  swatch,
}: {
  name: string;
  value: number;
  max: number;
  swatch?: string;
}) {
  return (
    <li className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-sm">
      <span className="flex items-center gap-2 tabular-nums">
        {swatch && (
          <span
            className="size-5 rounded border border-black/10"
            style={{ background: swatch }}
          />
        )}
        {name}
      </span>
      <span className="h-3">
        <span
          className="bg-brand-600 block h-full rounded-r"
          style={{ width: `${max ? (value / max) * 100 : 0}%` }}
        />
      </span>
      <span className="text-right font-semibold tabular-nums">{value}</span>
    </li>
  );
}

export default function AnalyticsPage() {
  const [days, setDays] = useState(14);
  const analytics = useAnalytics(days);
  return (
    <>
      <PageHeader
        title="Analytics"
        text="The numbers refresh by themselves every 30 seconds."
        action={
          <Segmented
            label="Days in the chart"
            value={days}
            onChange={setDays}
            options={RANGES.map((n) => ({ value: n, label: `${n} days` }))}
          />
        }
      />
      <QueryView query={analytics} skeleton={<AnalyticsSkeleton />}>
        {({
          totals,
          days: perDay,
          ratingCounts,
          topColors,
          latestFeedback,
          updatedAt,
        }) => (
          <div className="space-y-6">
            <section
              aria-label="Totals"
              className="grid grid-cols-2 gap-4 lg:grid-cols-4"
            >
              <StatCard
                icon={Image}
                tone="purple"
                value={totals.photosUploaded}
                label="Photos uploaded"
              />
              <StatCard
                icon={Bookmark}
                tone="orange"
                value={totals.projectsSaved}
                label="Designs saved"
              />
              <StatCard
                icon={Clock}
                tone="green"
                value={formatDuration(totals.averageVisitSeconds)}
                label={`Average visit (${plural(totals.visits, 'visit')})`}
              />
              <StatCard
                icon={Star}
                tone="pink"
                value={
                  totals.averageRating === null
                    ? 'None yet'
                    : `${totals.averageRating.toFixed(1)} / 5`
                }
                label={`Rating (${plural(totals.feedbackCount, 'answer')})`}
              />
            </section>
            <Glass>
              <h2 className="mb-4">Uploads and saves per day</h2>
              <LineChart
                label="Photos uploaded and designs saved per day"
                dates={perDay.map((d) => d.date)}
                series={[
                  {
                    name: 'Photos uploaded',
                    color: '#6d28d9',
                    values: perDay.map((d) => d.photosUploaded),
                  },
                  {
                    name: 'Designs saved',
                    color: '#d97706',
                    values: perDay.map((d) => d.projectsSaved),
                  },
                ]}
              />
            </Glass>
            <div className="grid gap-6 lg:grid-cols-2">
              <Glass>
                <h2 className="mb-4">Most used wall colours</h2>
                {topColors.length ? (
                  <ul className="space-y-3">
                    {topColors.map(({ hex, walls }) => (
                      <BarRow
                        key={hex}
                        name={hex.toUpperCase()}
                        swatch={hex}
                        value={walls}
                        max={topColors[0].walls}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">
                    Shows up when users save their first designs.
                  </p>
                )}
              </Glass>
              <Glass>
                <h2 className="mb-4">Ratings</h2>
                <ul className="space-y-3">
                  {ratingCounts
                    .map((count, i) => (
                      <BarRow
                        key={i}
                        name={plural(i + 1, 'star')}
                        value={count}
                        max={Math.max(...ratingCounts)}
                      />
                    ))
                    .reverse()}
                </ul>
              </Glass>
            </div>
            <Glass>
              <h2 className="mb-4">Latest feedback</h2>
              {latestFeedback.length ? (
                <ul className="divide-line divide-y">
                  {latestFeedback.map((item) => (
                    <li key={item.createdAt} className="py-3 first:pt-0">
                      <p className="text-sm">
                        <strong>{item.userName ?? 'Deleted user'}</strong>,{' '}
                        {item.rating} out of 5
                        <span className="text-muted">
                          , {formatDateTime(item.createdAt)}
                        </span>
                      </p>
                      {item.comment && <p className="mt-1">{item.comment}</p>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">Nobody has sent feedback yet.</p>
              )}
            </Glass>
            <p className="text-muted text-sm">
              {plural(totals.users, 'user')} in total. Last updated{' '}
              {new Date(updatedAt).toLocaleTimeString()}.
            </p>
          </div>
        )}
      </QueryView>
    </>
  );
}
