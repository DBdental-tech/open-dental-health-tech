/** Local calendar date as YYYY-MM-DD (toISOString would shift it to UTC). */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Parses YYYY-MM-DD as local midday, clear of daylight-saving changes. */
export function fromDateKey(key: string): Date {
  return new Date(`${key}T12:00:00`);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}
