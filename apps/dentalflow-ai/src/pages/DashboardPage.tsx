import { Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ActivityChart, ActivityTable } from '../components/ActivityChart';
import type { FaqDraft } from '../components/FaqForm';
import { Button, Card, EmptyState, IconButton, PageHeader } from '../components/ui';
import { demoActivity } from '../data/seed';
import { activityStore, appointmentStore, handoffStore } from '../data/stores';
import { useStore } from '../data/storage';
import { lastDays, summarize, topTopics } from '../domain/activity';
import { fromDateKey, toDateKey } from '../domain/dates';
import { formatAgo, formatDay, formatPercent, m } from '../i18n';
import { href } from '../router';

const CHART_DAYS = 14;

export function DashboardPage({ onAnswer }: { onAnswer: (draft: FaqDraft) => void }) {
  const appointments = useStore(appointmentStore).filter((a) => a.status === 'pending');
  const handoffs = useStore(handoffStore).filter((h) => !h.resolved);
  const activity = useStore(activityStore);
  const [asTable, setAsTable] = useState(false);

  const todayKey = toDateKey(new Date());
  const days = useMemo(() => {
    const today = fromDateKey(todayKey);
    return lastDays([demoActivity(today, CHART_DAYS), activity], today, CHART_DAYS);
  }, [activity, todayKey]);
  const week = summarize(days.slice(-7));
  const previousWeek = summarize(days.slice(-14, -7));
  const topics = topTopics(days, 5);
  const topCount = topics[0]?.count ?? 1;

  return (
    <>
      <PageHeader
        title={m.dashboard.title}
        subtitle={m.dashboard.subtitle}
        action={
          <span className="rounded-full bg-warn-soft px-3 py-1.5 text-sm font-medium text-warn">
            {m.common.demoData}
          </span>
        }
      />

      <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
        <Stat
          label={m.dashboard.pendingAppointments}
          value={String(appointments.length)}
          detail={appointments.length ? m.dashboard.waiting : m.dashboard.allDone}
        />
        <Stat
          label={m.dashboard.pendingQuestions}
          value={String(handoffs.length)}
          detail={handoffs.length ? m.dashboard.needsReview : m.dashboard.allDone}
        />
        <Stat
          label={m.dashboard.conversations}
          value={String(week.total)}
          detail={m.dashboard.versusPrevious(week.total - previousWeek.total)}
        />
        <Stat
          label={m.dashboard.resolvedShare}
          value={week.resolvedShare === null ? '–' : formatPercent(week.resolvedShare)}
          detail={m.dashboard.resolvedDetail}
        />
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={m.dashboard.pendingQuestions}>
          {handoffs.length === 0 ? (
            <EmptyState>{m.dashboard.noQuestions}</EmptyState>
          ) : (
            <ul className="-my-3 divide-y divide-line lg:max-h-96 lg:overflow-y-auto">
              {handoffs.map((h) => (
                <li key={h.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium break-words">{h.text ?? m.handoff[h.reason]}</p>
                    <p className="text-sm text-muted">
                      {h.reason === 'clinical' || h.reason === 'urgent'
                        ? m.handoff.textNotStored
                        : h.text && m.handoff[h.reason]}
                    </p>
                    <p className="text-sm text-muted">{formatAgo(h.createdAt)}
                    </p>
                    {h.text && (
                      <Button
                        variant="ghost"
                        className="-ml-4"
                        onClick={() => onAnswer({ handoff: { id: h.id, text: h.text! } })}
                      >
                        {m.dashboard.createAnswer}
                      </Button>
                    )}
                  </div>
                  <IconButton
                    label={`${m.dashboard.markDone}: ${h.text ?? m.handoff[h.reason]}`}
                    onClick={() =>
                      handoffStore.set((list) =>
                        list.map((x) => (x.id === h.id ? { ...x, resolved: true } : x)),
                      )
                    }
                  >
                    <Check size={20} aria-hidden />
                  </IconButton>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title={m.dashboard.latestAppointments}
          action={
            <a
              href={href('appointments')}
              className="shrink-0 py-1 text-sm font-semibold text-brand-dark underline-offset-4 hover:underline"
            >
              {m.dashboard.seeAll}
            </a>
          }
        >
          {appointments.length === 0 ? (
            <EmptyState>{m.dashboard.noAppointments}</EmptyState>
          ) : (
            <ul className="-my-3 divide-y divide-line">
              {appointments.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="font-medium break-words">{a.patientAlias}</p>
                    <p className="text-sm text-muted">{m.appointments.reasons[a.reason]}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-medium">{formatDay(fromDateKey(a.preferredDate))}</p>
                    <p className="text-sm text-muted">{m.appointments.slots[a.preferredSlot]}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title={m.dashboard.activityTitle}
          subtitle={m.dashboard.activitySubtitle}
          action={
            <Button variant="ghost" className="-mt-2 -mr-3" onClick={() => setAsTable((v) => !v)}>
              {asTable ? m.dashboard.showChart : m.dashboard.showTable}
            </Button>
          }
        >
          {asTable ? <ActivityTable days={days} /> : <ActivityChart days={days} />}
        </Card>

        <Card title={m.dashboard.topicsTitle} subtitle={m.dashboard.topicsSubtitle}>
          <ul className="space-y-4">
            {topics.map(({ topic, count }) => (
              <li key={topic}>
                <div className="mb-1.5 flex justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate">{topic}</span>
                  <span className="font-semibold tabular-nums">{count}</span>
                </div>
                <div aria-hidden className="h-2.5 rounded-r bg-series-1" style={{ width: `${(count / topCount) * 100}%` }} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="flex flex-col bg-surface p-4 md:p-5">
      <dt className="text-sm font-medium text-muted">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{value}</dd>
      <dd className="mt-1 text-sm text-muted">{detail}</dd>
    </div>
  );
}
