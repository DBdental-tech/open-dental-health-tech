import type { LanguagePack } from '../assistant/engine';
import { es as esAssistant } from '../assistant/languages/es';
import { formatOpenDays } from '../domain/clinic';
import type { Clinic } from '../domain/types';
import { es, type Messages } from './es';

interface Locale {
  /** BCP 47 tag, used for dates and lists. */
  tag: string;
  messages: Messages;
  assistant: LanguagePack;
}

/**
 * To add Catalan or English: translate i18n/es.ts, write the matching
 * assistant/languages file and register both here. TypeScript reports any
 * missing text. See docs/architecture.md.
 */
const locales = {
  es: { tag: 'es-ES', messages: es, assistant: esAssistant },
} satisfies Record<string, Locale>;

export const locale: Locale = locales.es;
export const m = locale.messages;

const dateFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale.tag, options);

const day = dateFormat({ weekday: 'short', day: 'numeric', month: 'short' });
const shortDay = dateFormat({ day: 'numeric', month: 'short' });
const percent = new Intl.NumberFormat(locale.tag, { style: 'percent', maximumFractionDigits: 0 });

export const formatDay = (date: Date) => day.format(date);
export const formatShortDay = (date: Date) => shortDay.format(date);
export const formatPercent = (value: number) => percent.format(value);

export const weekdayName = (weekday: number, style: 'short' | 'long') =>
  dateFormat({ weekday: style }).format(new Date(2024, 0, 7 + weekday, 12));

export function formatAgo(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  const relative = new Intl.RelativeTimeFormat(locale.tag, { numeric: 'auto' });
  if (minutes < 60) return relative.format(-minutes, 'minute');
  if (minutes < 24 * 60) return relative.format(-Math.floor(minutes / 60), 'hour');
  return relative.format(-Math.floor(minutes / (24 * 60)), 'day');
}

export const openDaysText = (clinic: Clinic) =>
  formatOpenDays(clinic.openDays, locale.tag, m.hours.to);

export function hoursText(clinic: Clinic): string {
  const days = openDaysText(clinic);
  // "de lunes a viernes" reads as a range; a list of days takes no "de".
  const isRange = days.includes(` ${m.hours.to} `);
  const sentence = isRange ? m.hours.sentence : m.hours.sentenceList;
  return sentence(days, clinic.opensAt, clinic.closesAt);
}
