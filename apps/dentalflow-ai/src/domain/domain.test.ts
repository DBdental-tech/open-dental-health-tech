import { describe, expect, it } from 'vitest';
import { demoActivity } from '../data/seed';
import { lastDays, recordActivity, summarize, topTopics } from './activity';
import { fillPlaceholders, formatOpenDays, isOpenOn } from './clinic';
import { toDateKey } from './dates';
import { redact } from './redact';

const clinic = { name: 'Demo', phone: '900 000 000', openDays: [1, 2, 3, 4, 5], opensAt: '09:00', closesAt: '20:00' };

describe('activity', () => {
  it('counts events and covers a continuous range across a month end', () => {
    let log = recordActivity({}, '2026-03-01', { type: 'resolved', topic: 'Citas' });
    log = recordActivity(log, '2026-03-01', { type: 'handedOff' });
    const days = lastDays([log], new Date(2026, 2, 1, 23, 59), 3);
    expect(days.map((d) => d.date)).toEqual(['2026-02-27', '2026-02-28', '2026-03-01']);
    expect(summarize(days)).toEqual({ resolved: 1, handedOff: 1, total: 2, resolvedShare: 0.5 });
    expect(topTopics(days, 5)).toEqual([{ topic: 'Citas', count: 1 }]);
  });

  it('has no share when there is no activity', () => {
    expect(summarize(lastDays([], new Date(), 7)).resolvedShare).toBeNull();
  });

  it('generates repeatable demo data whose topics add up', () => {
    const today = new Date(2026, 11, 24);
    const log = demoActivity(today, 14);
    expect(demoActivity(today, 14)).toEqual(log);
    for (const day of Object.values(log)) {
      expect(Object.values(day.topics).reduce((a, b) => a + b, 0)).toBe(day.resolved);
    }
  });
});

describe('clinic', () => {
  it('describes opening days', () => {
    expect(formatOpenDays([1, 2, 3, 4, 5], 'es', 'a')).toBe('lunes a viernes');
    expect(formatOpenDays([1, 3, 5], 'es', 'a')).toBe('lunes, miércoles y viernes');
    expect(formatOpenDays([0, 6], 'es', 'a')).toBe('sábado y domingo');
  });
  it('fills placeholders', () => {
    expect(fillPlaceholders('{clinica}: {telefono}, {horario}', clinic, 'H')).toBe('Demo: 900 000 000, H');
  });
  it('knows closed days', () => {
    expect(isOpenOn(clinic, '2026-12-24')).toBe(true);
    expect(isOpenOn(clinic, '2026-12-27')).toBe(false);
  });
});

it('uses the local calendar date', () => {
  expect(toDateKey(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
});

it.each([
  ['Soy ana@ejemplo.es', 'Soy [email]'],
  ['mi DNI es 12345678Z', 'mi DNI es [DNI/NIE]'],
  ['NIE X1234567L vale', 'NIE [DNI/NIE] vale'],
  ['llamad al 612 34 56 78 hoy', 'llamad al [número] hoy'],
  ['llamad al +34 612345678', 'llamad al [número]'],
  ['¿Abrís a las 9 o a las 10?', '¿Abrís a las 9 o a las 10?'],
])('redacts %s', (input, output) => expect(redact(input)).toBe(output));
