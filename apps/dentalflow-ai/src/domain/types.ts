export interface Faq {
  id: string;
  category: string;
  question: string;
  /** May contain {clinica}, {telefono} and {horario}; see domain/clinic.ts. */
  answer: string;
  /** Extra words patients may use for the same thing. */
  keywords: string[];
  /** Inactive entries are kept but never used by the assistant. */
  active: boolean;
  updatedAt: string;
}

export const APPOINTMENT_REASONS = [
  'checkup',
  'cleaning',
  'orthodontics',
  'aesthetics',
  'implants',
  'children',
  'other',
] as const;
export type AppointmentReason = (typeof APPOINTMENT_REASONS)[number];

export const TIME_SLOTS = ['morning', 'midday', 'afternoon', 'any'] as const;
export type TimeSlot = (typeof TIME_SLOTS)[number];

export const APPOINTMENT_STATUSES = ['pending', 'contacted', 'confirmed', 'dismissed'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

/**
 * Deliberately has no free-text or contact fields: the reason is a closed list
 * so that nobody can type health details into it.
 */
export interface Appointment {
  id: string;
  patientAlias: string;
  reason: AppointmentReason;
  /** YYYY-MM-DD */
  preferredDate: string;
  preferredSlot: TimeSlot;
  status: AppointmentStatus;
  createdAt: string;
}

export const HANDOFF_REASONS = ['no_answer', 'staff', 'clinical', 'urgent'] as const;
export type HandoffReason = (typeof HANDOFF_REASONS)[number];

/** A question the assistant passed on to the clinic's staff. */
export interface Handoff {
  id: string;
  reason: HandoffReason;
  /** Only present for `no_answer`; health-related messages are never stored. */
  text: string | null;
  resolved: boolean;
  createdAt: string;
}

export interface DayActivity {
  resolved: number;
  handedOff: number;
  /** Answers per FAQ category. */
  topics: Record<string, number>;
}
/** Keyed by YYYY-MM-DD. Counters only: no messages. */
export type ActivityLog = Record<string, DayActivity>;

export interface Clinic {
  name: string;
  phone: string;
  /** 0 = Sunday … 6 = Saturday */
  openDays: number[];
  opensAt: string;
  closesAt: string;
}
