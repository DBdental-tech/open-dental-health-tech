import {
  APPOINTMENT_REASONS,
  APPOINTMENT_STATUSES,
  HANDOFF_REASONS,
  TIME_SLOTS,
  type ActivityLog,
  type Appointment,
  type Clinic,
  type Faq,
  type Handoff,
} from '../domain/types';
import { seedAppointments, seedClinic, seedFaqs, seedHandoffs } from './seed';
import { createStore } from './storage';

type Shape = Record<string, unknown>;
const isObject = (v: unknown): v is Shape => typeof v === 'object' && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === 'string';
const isListOf =
  <T>(check: (item: Shape) => boolean) =>
  (v: unknown): v is T[] =>
    Array.isArray(v) && v.every((item) => isObject(item) && check(item));
const oneOf = (options: readonly string[], v: unknown) => isText(v) && options.includes(v);

export const faqStore = createStore<Faq[]>(
  'faqs',
  seedFaqs,
  isListOf<Faq>(
    (f) =>
      [f.id, f.category, f.question, f.answer, f.updatedAt].every(isText) &&
      Array.isArray(f.keywords) &&
      f.keywords.every(isText) &&
      typeof f.active === 'boolean',
  ),
);

export const appointmentStore = createStore<Appointment[]>(
  'appointments',
  seedAppointments,
  isListOf<Appointment>(
    (a) =>
      [a.id, a.patientAlias, a.preferredDate, a.createdAt].every(isText) &&
      oneOf(APPOINTMENT_REASONS, a.reason) &&
      oneOf(TIME_SLOTS, a.preferredSlot) &&
      oneOf(APPOINTMENT_STATUSES, a.status),
  ),
);

export const handoffStore = createStore<Handoff[]>(
  'handoffs',
  seedHandoffs,
  isListOf<Handoff>(
    (h) =>
      [h.id, h.createdAt].every(isText) &&
      oneOf(HANDOFF_REASONS, h.reason) &&
      (h.text === null || isText(h.text)) &&
      typeof h.resolved === 'boolean',
  ),
);

export const activityStore = createStore<ActivityLog>(
  'activity',
  () => ({}),
  (v): v is ActivityLog =>
    isObject(v) &&
    Object.values(v).every(
      (d) =>
        isObject(d) &&
        typeof d.resolved === 'number' &&
        typeof d.handedOff === 'number' &&
        isObject(d.topics),
    ),
);

export const clinicStore = createStore<Clinic>(
  'clinic',
  seedClinic,
  (v): v is Clinic =>
    isObject(v) &&
    [v.name, v.phone, v.opensAt, v.closesAt].every(isText) &&
    Array.isArray(v.openDays) &&
    v.openDays.every((d) => typeof d === 'number'),
);

const allStores = {
  clinic: clinicStore,
  faqs: faqStore,
  appointments: appointmentStore,
  handoffs: handoffStore,
  activity: activityStore,
};

export function resetAll() {
  Object.values(allStores).forEach((store) => store.reset());
}

/** Removes requests, handed-off questions and counters. Keeps FAQs and clinic details. */
export function deletePatientRecords() {
  appointmentStore.set(() => []);
  handoffStore.set(() => []);
  activityStore.set(() => ({}));
}

export function exportAll(): string {
  const data = Object.fromEntries(
    Object.entries(allStores).map(([name, store]) => [name, store.get()]),
  );
  return JSON.stringify({ app: 'dentalflow-ai', exportedAt: new Date().toISOString(), data }, null, 2);
}
