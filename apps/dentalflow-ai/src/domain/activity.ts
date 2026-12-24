import { addDays, toDateKey } from './dates';
import type { ActivityLog, DayActivity } from './types';

export interface DayPoint extends DayActivity {
  date: string;
}

const emptyDay = (): DayActivity => ({ resolved: 0, handedOff: 0, topics: {} });

export function recordActivity(
  log: ActivityLog,
  date: string,
  event: { type: 'resolved'; topic: string } | { type: 'handedOff' },
): ActivityLog {
  const day = log[date] ?? emptyDay();
  if (event.type === 'handedOff') {
    return { ...log, [date]: { ...day, handedOff: day.handedOff + 1 } };
  }
  const topics = { ...day.topics, [event.topic]: (day.topics[event.topic] ?? 0) + 1 };
  return { ...log, [date]: { ...day, resolved: day.resolved + 1, topics } };
}

/** The `count` days ending on `today`, oldest first, summed over all logs. */
export function lastDays(logs: ActivityLog[], today: Date, count: number): DayPoint[] {
  return Array.from({ length: count }, (_, i) => {
    const date = toDateKey(addDays(today, i - count + 1));
    const total = emptyDay();
    for (const log of logs) {
      const day = log[date];
      if (!day) continue;
      total.resolved += day.resolved;
      total.handedOff += day.handedOff;
      for (const [topic, n] of Object.entries(day.topics)) {
        total.topics[topic] = (total.topics[topic] ?? 0) + n;
      }
    }
    return { date, ...total };
  });
}

export function summarize(days: DayPoint[]) {
  const resolved = days.reduce((sum, d) => sum + d.resolved, 0);
  const handedOff = days.reduce((sum, d) => sum + d.handedOff, 0);
  const total = resolved + handedOff;
  return { resolved, handedOff, total, resolvedShare: total ? resolved / total : null };
}

export function topTopics(days: DayPoint[], limit: number): { topic: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const day of days) {
    for (const [topic, n] of Object.entries(day.topics)) {
      counts.set(topic, (counts.get(topic) ?? 0) + n);
    }
  }
  return [...counts]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic))
    .slice(0, limit);
}
