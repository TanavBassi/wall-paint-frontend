import { useState } from 'react';

export interface Series {
  name: string;
  color: string;
  values: number[];
}

const W = 760;
const H = 240;
const PAD = { top: 14, right: 12, bottom: 28, left: 34 };

/** A round number at or above the highest value, that splits in four whole steps. */
export function niceMax(highest: number): number {
  const step = Math.max(1, highest / 4);
  const size = 10 ** Math.floor(Math.log10(step));
  const nice = [1, 2, 5, 10].find((n) => n * size >= step) ?? 10;
  return nice * size * 4;
}

/** Lines over time, with a readout for the day under the pointer and a table of the same numbers. */
export function LineChart({
  label,
  dates,
  series,
}: {
  label: string;
  dates: string[];
  series: Series[];
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
  const x = (i: number) =>
    PAD.left +
    (i * (W - PAD.left - PAD.right)) / Math.max(1, dates.length - 1);
  const y = (value: number) =>
    PAD.top + (1 - value / max) * (H - PAD.top - PAD.bottom);
  // The dates are days, not moments, so no time zone may move them.
  const day = (date: string) =>
    new Date(date).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    });
  const every = Math.ceil(dates.length / 7);
  const shown = active ?? -1;

  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-5 text-sm">
        {series.map(({ name, color }) => (
          <li key={name} className="flex items-center gap-2">
            <span
              aria-hidden
              className="h-0.5 w-5 rounded"
              style={{ background: color }}
            />
            {name}
          </li>
        ))}
      </ul>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`${label}. The numbers are in the table below.`}
          className="w-full"
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            const at = ((e.clientX - box.left) / box.width) * W;
            const step = x(1) - x(0) || 1;
            const i = Math.round((at - PAD.left) / step);
            setActive(Math.min(dates.length - 1, Math.max(0, i)));
          }}
          onPointerLeave={() => setActive(null)}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={y((max * i) / 4)}
                y2={y((max * i) / 4)}
                className="stroke-line"
              />
              <text
                x={PAD.left - 8}
                y={y((max * i) / 4) + 4}
                textAnchor="end"
                className="fill-muted text-xs tabular-nums"
              >
                {(max * i) / 4}
              </text>
            </g>
          ))}
          {dates.map(
            (date, i) =>
              i % every === 0 && (
                <text
                  key={date}
                  x={x(i)}
                  y={H - 8}
                  textAnchor={i === 0 ? 'start' : 'middle'}
                  className="fill-muted text-xs"
                >
                  {day(date)}
                </text>
              ),
          )}
          {active !== null && (
            <line
              x1={x(active)}
              x2={x(active)}
              y1={PAD.top}
              y2={H - PAD.bottom}
              className="stroke-muted"
            />
          )}
          {series.map(({ name, color, values }) => (
            <g key={name}>
              <polyline
                points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {active !== null && (
                <circle
                  cx={x(active)}
                  cy={y(values[active])}
                  r="5"
                  fill={color}
                  stroke="#fff"
                  strokeWidth="2"
                />
              )}
            </g>
          ))}
        </svg>
        {active !== null && (
          <div
            className="glass rounded-control pointer-events-none absolute top-0 bg-white/95 px-3 py-2 text-sm"
            style={
              x(shown) < W / 2
                ? { left: `${(x(shown) / W) * 100 + 2}%` }
                : { right: `${100 - (x(shown) / W) * 100 + 2}%` }
            }
          >
            <p className="text-muted mb-1">{day(dates[active])}</p>
            {series.map(({ name, color, values }) => (
              <p key={name} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-0.5 w-3"
                  style={{ background: color }}
                />
                <strong>{values[active]}</strong> {name}
              </p>
            ))}
          </div>
        )}
      </div>
      <details className="mt-3 text-sm">
        <summary className="text-brand-700 font-medium">
          Show the numbers as a table
        </summary>
        <div className="mt-2 max-h-64 overflow-auto">
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr className="text-muted">
                <th className="py-1 font-medium">Day</th>
                {series.map(({ name }) => (
                  <th key={name} className="py-1 font-medium">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dates.map((date, i) => (
                <tr key={date} className="border-line border-t">
                  <td className="py-1">{day(date)}</td>
                  {series.map(({ name, values }) => (
                    <td key={name} className="py-1">
                      {values[i]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
