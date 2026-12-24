import { useId, useState, type FormEvent } from 'react';
import { isBlockedBySafety } from '../assistant/engine';
import { faqStore, handoffStore } from '../data/stores';
import { useStore } from '../data/storage';
import type { Faq } from '../domain/types';
import { locale, m } from '../i18n';
import { Dialog, DialogActions } from './Dialog';
import { useToast } from './Toast';
import { Button, Field, inputClass } from './ui';

export interface FaqDraft {
  /** Set when editing an existing FAQ. */
  faq?: Faq;
  /** Set when answering a question the assistant could not answer. */
  handoff?: { id: string; text: string };
}

export function FaqForm({ draft, onClose }: { draft: FaqDraft; onClose: () => void }) {
  const faqs = useStore(faqStore);
  const toast = useToast();
  const listId = useId();
  const [question, setQuestion] = useState(draft.faq?.question ?? draft.handoff?.text ?? '');
  const [answer, setAnswer] = useState(draft.faq?.answer ?? '');
  const [category, setCategory] = useState(draft.faq?.category ?? '');
  const [keywords, setKeywords] = useState(draft.faq?.keywords.join(', ') ?? '');
  const [active, setActive] = useState(draft.faq?.active ?? true);
  const [submitted, setSubmitted] = useState(false);
  const categories = [...new Set(faqs.map((f) => f.category))].sort((a, b) => a.localeCompare(b));
  const required = (value: string) => (submitted && !value.trim() ? m.faqs.required : undefined);

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (![question, answer, category].every((v) => v.trim())) return;

    const typed = category.trim();
    const saved: Faq = {
      id: draft.faq?.id ?? crypto.randomUUID(),
      question: question.trim(),
      answer: answer.trim(),
      // Reuse the existing spelling so "citas" does not split from "Citas".
      category: categories.find((c) => c.toLowerCase() === typed.toLowerCase()) ?? typed,
      keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
      active,
      updatedAt: new Date().toISOString(),
    };
    faqStore.set((list) =>
      list.some((f) => f.id === saved.id)
        ? list.map((f) => (f.id === saved.id ? saved : f))
        : [saved, ...list],
    );
    const answered = draft.handoff?.id;
    if (answered) {
      handoffStore.set((list) => list.map((h) => (h.id === answered ? { ...h, resolved: true } : h)));
    }
    toast(active ? m.faqs.saved : m.faqs.savedInactive);
    onClose();
  }

  return (
    <Dialog title={draft.faq ? m.faqs.editTitle : m.faqs.createTitle} onClose={onClose}>
      <form noValidate onSubmit={submit} className="space-y-5">
        <Field label={m.faqs.question} error={required(question)}>
          {(ids) => (
            <input {...ids} value={question} maxLength={200} onChange={(e) => setQuestion(e.target.value)} className={inputClass} />
          )}
        </Field>
        {isBlockedBySafety(question, locale.assistant) && (
          <p role="status" className="rounded-lg bg-warn-soft px-3 py-2 text-sm font-medium text-warn">
            {m.faqs.blockedBySafety}
          </p>
        )}
        <Field label={m.faqs.answer} help={m.faqs.answerHelp} error={required(answer)}>
          {(ids) => (
            <textarea {...ids} value={answer} rows={5} maxLength={1200} onChange={(e) => setAnswer(e.target.value)} className={inputClass} />
          )}
        </Field>
        <Field label={m.faqs.category} help={m.faqs.categoryHelp} error={required(category)}>
          {(ids) => (
            <>
              <input {...ids} value={category} list={listId} maxLength={40} onChange={(e) => setCategory(e.target.value)} className={inputClass} />
              <datalist id={listId}>
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </>
          )}
        </Field>
        <Field label={m.faqs.keywords} help={m.faqs.keywordsHelp}>
          {(ids) => (
            <input {...ids} value={keywords} maxLength={300} onChange={(e) => setKeywords(e.target.value)} className={inputClass} />
          )}
        </Field>
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-5 accent-brand" />
          {m.faqs.active}
        </label>
        <DialogActions>
          <Button variant="secondary" onClick={onClose}>
            {m.common.cancel}
          </Button>
          <Button type="submit">{m.common.save}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
