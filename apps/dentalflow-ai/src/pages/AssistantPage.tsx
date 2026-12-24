import { CalendarDays, Info, RotateCcw, Send, TriangleAlert, UserRound } from 'lucide-react';
import { useEffect, useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { decide } from '../assistant/engine';
import { Button, PageHeader } from '../components/ui';
import { activityStore, clinicStore, faqStore, handoffStore } from '../data/stores';
import { useStore } from '../data/storage';
import { recordActivity } from '../domain/activity';
import { fillPlaceholders } from '../domain/clinic';
import { toDateKey } from '../domain/dates';
import { redact } from '../domain/redact';
import type { Clinic, Faq, HandoffReason } from '../domain/types';
import { hoursText, locale, m } from '../i18n';

export interface ChatMessage {
  id: string;
  from: 'patient' | 'assistant';
  text: string;
  source?: string;
  urgent?: boolean;
  suggestions?: { faqId: string; question: string }[];
  offerAppointment?: boolean;
  /** Offers to pass the matter to staff. `question` is kept only for no_answer. */
  offerHandoff?: { reason: HandoffReason; question: string };
}

type Reply = Omit<ChatMessage, 'id' | 'from'>;

function addHandoff(reason: HandoffReason, question: string) {
  handoffStore.set((list) => [
    {
      id: crypto.randomUUID(),
      reason,
      text: reason === 'no_answer' ? redact(question) : null,
      resolved: false,
      createdAt: new Date().toISOString(),
    },
    ...list,
  ]);
}

function count(event: Parameters<typeof recordActivity>[2]) {
  activityStore.set((log) => recordActivity(log, toDateKey(new Date()), event));
}

function answerWith(faq: Faq, clinic: Clinic): Reply {
  count({ type: 'resolved', topic: faq.category });
  return {
    text: fillPlaceholders(faq.answer, clinic, hoursText(clinic)),
    source: faq.question,
  };
}

function noAnswer(question: string): Reply {
  return { text: m.assistant.noAnswer, offerHandoff: { reason: 'no_answer', question } };
}

/** Turns the engine's decision into a message and records what happened. */
function respond(message: string, faqs: Faq[], clinic: Clinic): Reply {
  const t = m.assistant;
  const decision = decide(message, faqs, locale.assistant);
  switch (decision.kind) {
    case 'answer':
      return answerWith(decision.faq, clinic);
    case 'suggest':
      return {
        text: t.suggest,
        suggestions: decision.faqs.map((f) => ({ faqId: f.id, question: f.question })),
        // Kept so "none of these" can pass on the original question.
        offerHandoff: { reason: 'no_answer', question: message },
      };
    case 'appointment':
      return { text: t.appointment, offerAppointment: true };
    case 'greeting':
      return { text: t.greeting };
    case 'thanks':
      return { text: t.thanks };
    case 'identity':
      return { text: t.identity, offerHandoff: { reason: 'staff', question: '' } };
    case 'crisis':
      count({ type: 'handedOff' });
      return { text: t.crisis, urgent: true };
    case 'staff':
      addHandoff('staff', message);
      count({ type: 'handedOff' });
      return { text: `${t.staff(clinic.phone)} ${t.demoNote}` };
    case 'clinical':
      count({ type: 'handedOff' });
      return {
        text: t.clinical(clinic.phone),
        offerAppointment: true,
        offerHandoff: { reason: 'clinical', question: '' },
      };
    case 'urgent':
      count({ type: 'handedOff' });
      return {
        text: t.urgent(clinic.phone),
        urgent: true,
        offerHandoff: { reason: 'urgent', question: '' },
      };
    case 'no_answer':
      count({ type: 'handedOff' });
      return noAnswer(message);
  }
}

export function AssistantPage({
  messages,
  setMessages,
  onRequestAppointment,
}: {
  messages: ChatMessage[];
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
  onRequestAppointment: () => void;
}) {
  const faqs = useStore(faqStore);
  const saved = useStore(clinicStore);
  // Non-breaking spaces keep the phone number on one line.
  const clinic = { ...saved, phone: saved.phone.replaceAll(' ', '\u00a0') };
  const [input, setInput] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const t = m.assistant;

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages]);

  function exchange(question: string, reply: Reply, answeredId?: string) {
    setMessages((list) => [
      // Options that have been used disappear from the earlier message.
      ...list.map((msg) =>
        msg.id === answeredId ? { ...msg, suggestions: undefined, offerHandoff: undefined } : msg,
      ) as ChatMessage[],
      { id: crypto.randomUUID(), from: 'patient', text: question },
      { id: crypto.randomUUID(), from: 'assistant', ...reply },
    ]);
    field.current?.focus();
  }

  function send(text: string) {
    const message = text.trim();
    if (!message) return;
    exchange(message, respond(message, faqs, clinic));
    setInput('');
  }

  function chooseSuggestion(from: ChatMessage, faqId: string, question: string) {
    const faq = faqs.find((f) => f.id === faqId && f.active);
    exchange(question, faq ? answerWith(faq, clinic) : noAnswer(question), from.id);
  }

  function handOff(from: ChatMessage) {
    const { reason, question } = from.offerHandoff!;
    addHandoff(reason, question);
    exchange(reason === 'no_answer' ? t.sendQuestion : t.notifyStaff, {
      text: `${t.handedOff} ${t.demoNote}`,
    }, from.id);
  }

  function rejectSuggestions(from: ChatMessage) {
    count({ type: 'handedOff' });
    exchange(t.noneOfThese, noAnswer(from.offerHandoff!.question), from.id);
  }

  return (
    <div className="flex h-[calc(100dvh-8.5rem)] min-h-112 flex-col md:h-[calc(100dvh-4rem)]">
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        action={
          messages.length > 0 && (
            <Button variant="secondary" onClick={() => setMessages([])}>
              <RotateCcw size={16} aria-hidden />
              {t.restart}
            </Button>
          )
        }
      />

      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <p className="flex gap-2 border-b border-line bg-brand-soft px-4 py-3 text-sm text-brand-dark md:px-6">
          <Info size={18} aria-hidden className="mt-0.5 shrink-0" />
          {t.disclaimer}
        </p>

        <div
          ref={log}
          role="log"
          aria-label={t.conversation}
          tabIndex={0}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5 md:px-6"
        >
          <Bubble from="assistant" text={t.welcome(clinic.name)} />
          {messages.length === 0 && (
            <div className="flex flex-wrap gap-2">
              {t.starters.map((s) => (
                <Choice key={s} onClick={() => send(s)}>
                  {s}
                </Choice>
              ))}
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className="space-y-2">
              <Bubble from={msg.from} text={msg.text} source={msg.source} urgent={msg.urgent} />
              {(msg.suggestions || msg.offerAppointment || msg.offerHandoff) && (
                <div className="flex flex-wrap gap-2">
                  {msg.suggestions?.map((s) => (
                    <Choice key={s.faqId} onClick={() => chooseSuggestion(msg, s.faqId, s.question)}>
                      {s.question}
                    </Choice>
                  ))}
                  {msg.offerAppointment && (
                    <Choice onClick={onRequestAppointment}>
                      <CalendarDays size={16} aria-hidden />
                      {t.requestAppointment}
                    </Choice>
                  )}
                  {msg.offerHandoff &&
                    (msg.suggestions ? (
                      <Choice onClick={() => rejectSuggestions(msg)}>{t.noneOfThese}</Choice>
                    ) : (
                      <Choice onClick={() => handOff(msg)}>
                        <UserRound size={16} aria-hidden />
                        {msg.offerHandoff.reason === 'no_answer' ? t.sendQuestion : t.notifyStaff}
                      </Choice>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            send(input);
          }}
          className="flex gap-2 border-t border-line p-3 md:p-4"
        >
          <input
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label={t.placeholder}
            placeholder={t.placeholder}
            maxLength={300}
            autoComplete="off"
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-[#7d9294] px-3 text-base placeholder:text-muted"
          />
          <Button type="submit" disabled={!input.trim()}>
            <Send size={18} aria-hidden />
            <span className="sr-only sm:not-sr-only">{t.send}</span>
          </Button>
        </form>
      </section>
    </div>
  );
}

function Bubble({
  from,
  text,
  source,
  urgent,
}: {
  from: ChatMessage['from'];
  text: string;
  source?: string | undefined;
  urgent?: boolean | undefined;
}) {
  const mine = from === 'patient';
  const tone = mine
    ? 'rounded-br-sm bg-brand text-white'
    : urgent
      ? 'rounded-bl-sm bg-danger-soft font-medium text-danger'
      : 'rounded-bl-sm bg-canvas';
  return (
    <div className={`flex ${mine ? 'justify-end' : ''}`}>
      <div className={`max-w-[88%] rounded-2xl px-4 py-3 md:max-w-xl ${tone}`}>
        <span className="sr-only">{mine ? m.assistant.you : m.assistant.bot}: </span>
        <p className="flex gap-2 break-words whitespace-pre-line">
          {urgent && <TriangleAlert size={20} aria-hidden className="mt-0.5 shrink-0" />}
          <span className="min-w-0">{text}</span>
        </p>
        {source && <p className="mt-2 text-sm text-muted">{m.assistant.source(source)}</p>}
      </div>
    </div>
  );
}

function Choice(props: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      {...props}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-brand px-4 py-2 text-left text-sm font-medium text-brand-dark transition-colors hover:bg-brand-soft"
    />
  );
}
