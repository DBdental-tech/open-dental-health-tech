import { useState } from 'react';
import type { DayPoint } from '../domain/activity';
import { fromDateKey } from '../domain/dates';
import { formatDay, formatShortDay, m } from '../i18n';

const series = [
  { key: 'resolved', label: m.dashboard.resolved, color: 'bg-series-1' },
  { key: 'handedOff', label: m.dashboard.handedOff, color: 'bg-series-2' },
] as const;

/** Rounds up to a scale that splits into four whole-number steps. */
const niceMax = (value: number) => Math.max(4, Math.ceil(value / 20) * 20);

export function ActivityChart({ days }: { days: DayPoint[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...days.map((d) => d.resolved + d.handedOff)));
  const ticks = [max, (max * 3) / 4, max / 2, max / 4, 0];
  const shown = active === null ? null : days[active];

  return (
    <div>
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {series.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span aria-hidden className={`size-3 rounded-sm ${s.color}`} />
            {s.label}
          </li>
        ))}
      </ul>

      <div className="relative h-56 pl-8" onMouseLeave={() => setActive(null)}>
        {ticks.map((tick, i) => (
          <div
            key={tick}
            aria-hidden
            className="absolute right-0 left-0 flex -translate-y-1/2 items-center gap-2"
            style={{ top: `${i * 25}%` }}
          >
            <span className="w-6 text-right text-xs text-muted tabular-nums">{tick}</span>
            <span className={`flex-1 border-t ${tick === 0 ? 'border-[#a9b8b9]' : 'border-line'}`} />
          </div>
        ))}

        <div className="relative flex h-full">
          {days.map((day, i) => (
            <button
              key={day.date}
              type="button"
              aria-label={`${formatDay(fromDateKey(day.date))}. ${series
                .map((s) => `${s.label}: ${day[s.key]}`)
                .join('. ')}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(i)}
              className={`flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-0.5 rounded-t-md ${i === active ? 'bg-canvas' : ''}`}
            >
              {[...series].reverse().map((s) => (
                <span
                  key={s.key}
                  className={`w-3/5 max-w-6 first:rounded-t ${s.color}`}
                  style={{ height: `${(day[s.key] / max) * 100}%` }}
                />
              ))}
            </button>
          ))}
        </div>

        {shown && active !== null && (
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 z-10 w-56 rounded-lg border border-line bg-surface p-3 text-sm shadow-lg"
            style={active < days.length / 2 ? { right: 0 } : { left: '2rem' }}
          >
            <p className="mb-1 font-semibold">{formatDay(fromDateKey(shown.date))}</p>
            {series.map((s) => (
              <p key={s.key} className="flex items-center gap-2">
                <span className={`size-2.5 rounded-sm ${s.color}`} />
                <span className="text-muted">{s.label}</span>
                <span className="ml-auto font-semibold tabular-nums">{shown[s.key]}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      <div aria-hidden className="mt-2 flex pl-8 text-xs text-muted">
        {days.map((day, i) => (
          <span key={day.date} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">
            {(days.length - 1 - i) % 3 === 0 && formatShortDay(fromDateKey(day.date))}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ActivityTable({ days }: { days: DayPoint[] }) {
  return (
    <div className="max-h-72 overflow-auto">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-surface text-left text-muted">
          <tr>
            <th className="py-2 font-medium">{m.dashboard.date}</th>
            {series.map((s) => (
              <th key={s.key} className="py-2 pl-3 text-right font-medium">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...days].reverse().map((day) => (
            <tr key={day.date} className="border-t border-line">
              <td className="py-2">{formatDay(fromDateKey(day.date))}</td>
              {series.map((s) => (
                <td key={s.key} className="py-2 pl-3 text-right tabular-nums">
                  {day[s.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
