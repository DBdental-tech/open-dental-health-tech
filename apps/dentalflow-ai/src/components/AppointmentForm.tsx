import { useState, type FormEvent } from 'react';
import { appointmentStore, clinicStore } from '../data/stores';
import { useStore } from '../data/storage';
import { isOpenOn } from '../domain/clinic';
import { toDateKey } from '../domain/dates';
import { APPOINTMENT_REASONS, TIME_SLOTS, type AppointmentReason, type TimeSlot } from '../domain/types';
import { m, openDaysText } from '../i18n';
import { Dialog, DialogActions } from './Dialog';
import { useToast } from './Toast';
import { Button, Field, FieldError, inputClass } from './ui';

const FIRST = ['Vera', 'Bruno', 'Carla', 'Hugo', 'Irene', 'Pau', 'Sofía', 'Leo'];
const LAST = ['Ejemplo', 'Ficticio', 'Prueba', 'Muestra', 'Simulado', 'Demo'];
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)]!;

type Errors = Partial<Record<'alias' | 'reason' | 'date' | 'fictional', string>>;

export function AppointmentForm({ onClose }: { onClose: () => void }) {
  const clinic = useStore(clinicStore);
  const toast = useToast();
  const [alias, setAlias] = useState('');
  const [reason, setReason] = useState<AppointmentReason | ''>('');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState<TimeSlot>('any');
  const [fictional, setFictional] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const t = m.appointments;

  function submit(event: FormEvent) {
    event.preventDefault();
    const today = toDateKey(new Date());
    const found: Errors = {};
    if (!/^[\p{L}\p{M}'’. -]{2,60}$/u.test(alias.trim())) found.alias = t.errors.alias;
    if (!reason) found.reason = t.errors.reason;
    if (!date || date < today) found.date = t.errors.date;
    else if (!isOpenOn(clinic, date)) found.date = t.errors.closed(openDaysText(clinic));
    if (!fictional) found.fictional = t.errors.fictional;
    setErrors(found);
    if (Object.keys(found).length > 0 || !reason) return;

    appointmentStore.set((list) => [
      {
        id: crypto.randomUUID(),
        patientAlias: alias.trim(),
        reason,
        preferredDate: date,
        preferredSlot: slot,
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      ...list,
    ]);
    toast(t.created);
    onClose();
  }

  return (
    <Dialog title={t.formTitle} onClose={onClose}>
      <p className="-mt-2 mb-5 text-muted">{t.formIntro}</p>
      <form noValidate onSubmit={submit} className="space-y-5">
        <Field
          label={t.alias}
          help={t.aliasHelp}
          error={errors.alias}
          action={
            <button
              type="button"
              onClick={() => setAlias(`${pick(FIRST)} ${pick(LAST)}`)}
              className="text-sm font-semibold text-brand-dark underline-offset-4 hover:underline"
            >
              {t.generate}
            </button>
          }
        >
          {(ids) => (
            <input {...ids} value={alias} maxLength={60} autoComplete="off" onChange={(e) => setAlias(e.target.value)} className={inputClass} />
          )}
        </Field>

        <Field label={t.reason} error={errors.reason}>
          {(ids) => (
            <select {...ids} value={reason} onChange={(e) => setReason(e.target.value as AppointmentReason)} className={inputClass}>
              <option value="" disabled>
                {t.choose}
              </option>
              {APPOINTMENT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {t.reasons[r]}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field label={t.date} error={errors.date}>
          {(ids) => (
            <input {...ids} type="date" value={date} min={toDateKey(new Date())} onChange={(e) => setDate(e.target.value)} className={inputClass} />
          )}
        </Field>

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">{t.slot}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TIME_SLOTS.map((s) => (
              <label
                key={s}
                className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-[#7d9294] px-2 text-sm font-medium has-checked:border-brand has-checked:bg-brand-soft has-checked:text-brand-dark has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
              >
                <input type="radio" name="slot" checked={slot === s} onChange={() => setSlot(s)} className="sr-only" />
                {t.slots[s]}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" checked={fictional} onChange={(e) => setFictional(e.target.checked)} className="size-5 accent-brand" />
            {t.fictional}
          </label>
          {errors.fictional && <FieldError>{errors.fictional}</FieldError>}
        </div>

        <DialogActions>
          <Button variant="secondary" onClick={onClose}>
            {m.common.cancel}
          </Button>
          <Button type="submit">{t.submit}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
