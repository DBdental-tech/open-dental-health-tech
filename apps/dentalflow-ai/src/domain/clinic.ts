import { fromDateKey } from './dates';
import type { Clinic } from './types';

/** Joins open days into ranges: "lunes a viernes", "lunes, miércoles y viernes". */
export function formatOpenDays(openDays: number[], locale: string, to: string): string {
  // Week starts on Monday, as in Spain.
  const week = [1, 2, 3, 4, 5, 6, 0].map((day) => ({ day, open: openDays.includes(day) }));
  // 2024-01-07 was a Sunday, so adding the weekday number gives its name.
  const name = (day: number) =>
    new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(new Date(2024, 0, 7 + day, 12));

  const runs: number[][] = [];
  let run: number[] | null = null;
  for (const { day, open } of week) {
    if (!open) {
      run = null;
    } else if (run) {
      run.push(day);
    } else {
      run = [day];
      runs.push(run);
    }
  }
  const parts = runs.flatMap((r) =>
    r.length > 2 ? [`${name(r[0]!)} ${to} ${name(r[r.length - 1]!)}`] : r.map(name),
  );
  return new Intl.ListFormat(locale, { type: 'conjunction' }).format(parts);
}

/** Fills the placeholders an FAQ answer may contain. */
export function fillPlaceholders(text: string, clinic: Clinic, hours: string): string {
  return text
    .replaceAll('{clinica}', clinic.name)
    .replaceAll('{telefono}', clinic.phone)
    .replaceAll('{horario}', hours);
}

export function isOpenOn(clinic: Clinic, dateKey: string): boolean {
  return clinic.openDays.includes(fromDateKey(dateKey).getDay());
}
