import { useState, type FormEvent, type ReactNode } from 'react';
import { ConfirmDialog } from '../components/Dialog';
import { useToast } from '../components/Toast';
import { Button, Card, Field, FieldError, PageHeader, inputClass } from '../components/ui';
import { clinicStore, deletePatientRecords, exportAll, resetAll } from '../data/stores';
import { useStore } from '../data/storage';
import { toDateKey } from '../domain/dates';
import type { Clinic } from '../domain/types';
import { m, weekdayName } from '../i18n';

function downloadCopy() {
  const url = URL.createObjectURL(new Blob([exportAll()], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `dentalflow-${toDateKey(new Date())}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function SettingsPage() {
  const clinic = useStore(clinicStore);
  const toast = useToast();
  const [confirming, setConfirming] = useState<'clear' | 'reset' | null>(null);
  const t = m.settings;

  return (
    <>
      <PageHeader title={t.title} subtitle={t.subtitle} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card title={t.clinicTitle} subtitle={t.clinicIntro}>
          {/* The key reloads the form after the demo data is restored. */}
          <ClinicForm key={JSON.stringify(clinic)} clinic={clinic} />
        </Card>

        <div className="space-y-6">
          <Card title={t.privacyTitle}>
            <ul className="list-disc space-y-2 pl-5 marker:text-brand">
              {t.privacyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </Card>

          <Card title={t.dataTitle}>
            <div className="divide-y divide-line">
              <DataAction help={t.exportHelp}>
                <Button variant="secondary" onClick={downloadCopy}>
                  {t.export}
                </Button>
              </DataAction>
              <DataAction help={t.clearHelp}>
                <Button variant="secondary" onClick={() => setConfirming('clear')}>
                  {t.clear}
                </Button>
              </DataAction>
              <DataAction help={t.resetHelp}>
                <Button variant="secondary" onClick={() => setConfirming('reset')}>
                  {t.reset}
                </Button>
              </DataAction>
            </div>
          </Card>
        </div>
      </div>

      {confirming && (
        <ConfirmDialog
          title={confirming === 'clear' ? t.clear : t.reset}
          body={confirming === 'clear' ? t.clearBody : t.resetBody}
          confirmLabel={confirming === 'clear' ? t.clear : t.reset}
          onConfirm={() => {
            if (confirming === 'clear') deletePatientRecords();
            else resetAll();
            toast(confirming === 'clear' ? t.cleared : t.resetDone);
          }}
          onClose={() => setConfirming(null)}
        />
      )}
    </>
  );
}

function DataAction({ help, children }: { help: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
      <p className="min-w-48 flex-1 text-sm text-muted">{help}</p>
      {children}
    </div>
  );
}

function ClinicForm({ clinic }: { clinic: Clinic }) {
  const toast = useToast();
  const [draft, setDraft] = useState(clinic);
  const [submitted, setSubmitted] = useState(false);
  const t = m.settings;
  const update = (change: Partial<Clinic>) => setDraft((d) => ({ ...d, ...change }));

  const hoursValid = Boolean(draft.opensAt) && draft.opensAt < draft.closesAt;
  const valid =
    draft.name.trim() && draft.phone.trim() && draft.openDays.length > 0 && hoursValid;

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (!valid) return;
    clinicStore.set(() => ({ ...draft, name: draft.name.trim(), phone: draft.phone.trim() }));
    toast(t.saved);
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <Field label={t.name} error={submitted && !draft.name.trim() ? m.faqs.required : undefined}>
        {(ids) => (
          <input {...ids} value={draft.name} maxLength={80} onChange={(e) => update({ name: e.target.value })} className={inputClass} />
        )}
      </Field>
      <Field label={t.phone} error={submitted && !draft.phone.trim() ? m.faqs.required : undefined}>
        {(ids) => (
          <input {...ids} type="tel" value={draft.phone} maxLength={20} onChange={(e) => update({ phone: e.target.value })} className={inputClass} />
        )}
      </Field>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">{t.openDays}</legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {[1, 2, 3, 4, 5, 6, 0].map((day) => (
            <label
              key={day}
              className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-[#7d9294] text-sm font-medium has-checked:border-brand has-checked:bg-brand-soft has-checked:text-brand-dark has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
            >
              <input
                type="checkbox"
                aria-label={weekdayName(day, 'long')}
                checked={draft.openDays.includes(day)}
                onChange={(e) =>
                  update({
                    openDays: e.target.checked
                      ? [...draft.openDays, day]
                      : draft.openDays.filter((d) => d !== day),
                  })
                }
                className="sr-only"
              />
              {weekdayName(day, 'short')}
            </label>
          ))}
        </div>
        {submitted && draft.openDays.length === 0 && <FieldError>{t.noDays}</FieldError>}
      </fieldset>
      <div className="grid grid-cols-2 gap-4">
        <Field label={t.opensAt}>
          {(ids) => (
            <input {...ids} type="time" value={draft.opensAt} onChange={(e) => update({ opensAt: e.target.value })} className={inputClass} />
          )}
        </Field>
        <Field label={t.closesAt} error={submitted && !hoursValid ? t.invalidHours : undefined}>
          {(ids) => (
            <input {...ids} type="time" value={draft.closesAt} onChange={(e) => update({ closesAt: e.target.value })} className={inputClass} />
          )}
        </Field>
      </div>
      <Button type="submit">{m.common.save}</Button>
    </form>
  );
}
