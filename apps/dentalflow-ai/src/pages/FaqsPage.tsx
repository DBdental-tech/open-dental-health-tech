import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { normalize } from '../assistant/text';
import { ConfirmDialog } from '../components/Dialog';
import type { FaqDraft } from '../components/FaqForm';
import { useToast } from '../components/Toast';
import { Button, EmptyState, IconButton, PageHeader, inputClass } from '../components/ui';
import { clinicStore, faqStore } from '../data/stores';
import { useStore } from '../data/storage';
import { fillPlaceholders } from '../domain/clinic';
import type { Faq } from '../domain/types';
import { hoursText, m } from '../i18n';

export function FaqsPage({ onEdit }: { onEdit: (draft: FaqDraft) => void }) {
  const faqs = useStore(faqStore);
  const clinic = useStore(clinicStore);
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [deleting, setDeleting] = useState<Faq | null>(null);
  const t = m.faqs;

  const categories = [...new Set(faqs.map((f) => f.category))].sort((a, b) => a.localeCompare(b));
  // The chosen category disappears when its last question is deleted or moved.
  const selected = categories.includes(category) ? category : '';
  const needle = normalize(search);
  const visible = faqs.filter(
    (f) =>
      (!selected || f.category === selected) &&
      normalize([f.question, f.answer, ...f.keywords].join(' ')).includes(needle),
  );
  const groups = categories
    .map((name) => ({ name, items: visible.filter((f) => f.category === name) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        action={
          <Button onClick={() => onEdit({})}>
            <Plus size={18} aria-hidden />
            {t.new}
          </Button>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} aria-hidden className="absolute top-3.5 left-3 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t.search}
            placeholder={t.search}
            className={`${inputClass} pl-10`}
          />
        </div>
        <select
          aria-label={t.categoryFilter}
          value={selected}
          onChange={(e) => setCategory(e.target.value)}
          className={`${inputClass} sm:w-60`}
        >
          <option value="">{t.allCategories}</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {groups.length === 0 && (
        <div className="rounded-2xl border border-line bg-surface">
          <EmptyState>{faqs.length === 0 ? t.emptyAll : t.empty}</EmptyState>
        </div>
      )}

      <div className="space-y-8">
        {groups.map((group) => (
          <section key={group.name}>
            <h2 className="mb-3 flex items-baseline gap-3 text-lg font-semibold">
              <span className="min-w-0 break-words">{group.name}</span>
              <span className="shrink-0 text-sm font-normal text-muted">{t.count(group.items.length)}</span>
            </h2>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
              {group.items.map((f) => (
                <li key={f.id} className="flex items-start gap-2 py-4 pr-2 pl-4 md:pr-4 md:pl-6">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold break-words">
                      {f.question}
                      {!f.active && (
                        <span className="ml-2 rounded-md bg-warn-soft px-2 py-0.5 text-sm font-medium text-warn">
                          {t.inactive}
                        </span>
                      )}
                    </h3>
                    <p className="mt-1 max-w-prose break-words whitespace-pre-line text-muted">
                      {fillPlaceholders(f.answer, clinic, hoursText(clinic))}
                    </p>
                  </div>
                  <IconButton label={t.editFor(f.question)} onClick={() => onEdit({ faq: f })}>
                    <Pencil size={18} aria-hidden />
                  </IconButton>
                  <IconButton label={t.deleteFor(f.question)} onClick={() => setDeleting(f)}>
                    <Trash2 size={18} aria-hidden />
                  </IconButton>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {deleting && (
        <ConfirmDialog
          title={t.deleteTitle}
          body={t.deleteBody(deleting.question)}
          confirmLabel={m.common.delete}
          onConfirm={() => {
            faqStore.set((list) => list.filter((f) => f.id !== deleting.id));
            toast(t.deleted);
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
