import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '../components/Dialog';
import { useToast } from '../components/Toast';
import { Button, EmptyState, FilterChips, IconButton, PageHeader } from '../components/ui';
import { appointmentStore } from '../data/stores';
import { useStore } from '../data/storage';
import { fromDateKey } from '../domain/dates';
import { APPOINTMENT_STATUSES, type Appointment, type AppointmentStatus } from '../domain/types';
import { formatAgo, formatDay, m } from '../i18n';

const statusStyle: Record<AppointmentStatus, string> = {
  pending: 'border-warn/40 bg-warn-soft text-warn',
  contacted: 'border-line bg-canvas text-ink',
  confirmed: 'border-brand/40 bg-brand-soft text-brand-dark',
  dismissed: 'border-line bg-surface text-muted',
};

const columns = 'lg:grid-cols-[1.3fr_1.3fr_1.2fr_1fr_9.5rem_2.75rem]';

export function AppointmentsPage({ onNew }: { onNew: () => void }) {
  const appointments = useStore(appointmentStore);
  const toast = useToast();
  const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all');
  const [deleting, setDeleting] = useState<Appointment | null>(null);
  const t = m.appointments;
  const visible = appointments.filter((a) => filter === 'all' || a.status === filter);

  const setStatus = (id: string, status: AppointmentStatus) =>
    appointmentStore.set((list) => list.map((a) => (a.id === id ? { ...a, status } : a)));

  return (
    <>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        action={
          <Button onClick={onNew}>
            <Plus size={18} aria-hidden />
            {t.new}
          </Button>
        }
      />

      <FilterChips
        label={t.filterLabel}
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: t.all, count: appointments.length },
          ...APPOINTMENT_STATUSES.map((s) => ({
            value: s,
            label: t.statuses[s],
            count: appointments.filter((a) => a.status === s).length,
          })),
        ]}
      />

      <div className="mt-5 rounded-2xl border border-line bg-surface">
        {visible.length === 0 ? (
          <EmptyState>{appointments.length === 0 ? t.emptyAll : t.empty}</EmptyState>
        ) : (
          <>
            <div
              aria-hidden
              className={`hidden gap-4 border-b border-line px-6 py-3 text-sm font-medium text-muted lg:grid ${columns}`}
            >
              <span>{t.patient}</span>
              <span>{t.reason}</span>
              <span>{t.preference}</span>
              <span>{t.received}</span>
              <span>{t.status}</span>
            </div>
            <ul className="divide-y divide-line">
              {visible.map((a) => (
                <li
                  key={a.id}
                  className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-4 lg:px-6 lg:py-3 ${columns}`}
                >
                  <p className="min-w-0 font-semibold break-words">{a.patientAlias}</p>
                  <p className="text-right text-sm text-muted lg:order-3 lg:text-left">
                    {formatAgo(a.createdAt)}
                  </p>
                  <p className="col-span-2 lg:order-1 lg:col-span-1">{t.reasons[a.reason]}</p>
                  <p className="col-span-2 lg:order-2 lg:col-span-1">
                    {formatDay(fromDateKey(a.preferredDate))}
                    <span className="text-muted"> · {t.slots[a.preferredSlot]}</span>
                  </p>
                  <select
                    aria-label={t.statusFor(a.patientAlias)}
                    value={a.status}
                    onChange={(e) => setStatus(a.id, e.target.value as AppointmentStatus)}
                    className={`mt-2 min-h-10 w-38 rounded-lg border px-2 text-sm font-semibold lg:order-4 lg:mt-0 ${statusStyle[a.status]}`}
                  >
                    {APPOINTMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {t.statuses[s]}
                      </option>
                    ))}
                  </select>
                  <IconButton
                    label={t.deleteFor(a.patientAlias)}
                    onClick={() => setDeleting(a)}
                    className="mt-2 justify-self-end lg:order-5 lg:mt-0"
                  >
                    <Trash2 size={18} aria-hidden />
                  </IconButton>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {deleting && (
        <ConfirmDialog
          title={t.deleteTitle}
          body={t.deleteBody(deleting.patientAlias)}
          confirmLabel={m.common.delete}
          onConfirm={() => {
            appointmentStore.set((list) => list.filter((a) => a.id !== deleting.id));
            toast(t.deleted);
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
