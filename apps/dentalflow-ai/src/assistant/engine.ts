import type { Faq } from '../domain/types';
import { isOneEditApart, normalize } from './text';

/** Everything the engine needs to know about one language. */
export interface LanguagePack {
  stopwords: Set<string>;
  suffixes: string[];
  crisis: RegExp[];
  urgent: RegExp[];
  clinical: RegExp[];
  identity: RegExp;
  staff: RegExp[];
  appointment: RegExp[];
  notAppointment: RegExp;
  greeting: RegExp;
  thanks: RegExp;
}

export type Decision =
  | {
      kind:
        | 'crisis'
        | 'urgent'
        | 'clinical'
        | 'identity'
        | 'staff'
        | 'appointment'
        | 'greeting'
        | 'thanks'
        | 'no_answer';
    }
  | { kind: 'answer'; faq: Faq }
  | { kind: 'suggest'; faqs: Faq[] };

const ANSWER_THRESHOLD = 0.6;
const SUGGEST_THRESHOLD = 0.25;
/** A runner-up this close to the best match means the question is ambiguous. */
const TIE_RATIO = 0.95;
const ANSWER_TEXT_WEIGHT = 0.35;

/**
 * Decides how to respond. It never writes text: answers come word for word from
 * the clinic's FAQs, so it cannot make up information.
 *
 * Order matters. Safety checks run first, so a message such as "me duele, ¿qué
 * horario tenéis?" is handed to a person instead of being answered as a FAQ.
 */
export function decide(message: string, faqs: Faq[], lang: LanguagePack): Decision {
  const text = normalize(message);
  const matches = (patterns: RegExp[]) => patterns.some((p) => p.test(text));

  if (matches(lang.crisis)) return { kind: 'crisis' };
  if (matches(lang.urgent)) return { kind: 'urgent' };
  if (matches(lang.clinical)) return { kind: 'clinical' };
  if (lang.identity.test(text)) return { kind: 'identity' };
  if (matches(lang.staff)) return { kind: 'staff' };
  if (lang.greeting.test(text)) return { kind: 'greeting' };
  if (lang.thanks.test(text)) return { kind: 'thanks' };
  if (matches(lang.appointment) && !lang.notAppointment.test(text)) return { kind: 'appointment' };

  const ranked = rank(text, faqs.filter((f) => f.active), lang);
  const [best, second] = ranked;
  if (!best || best.score < SUGGEST_THRESHOLD) return { kind: 'no_answer' };
  const tied = second !== undefined && second.score >= best.score * TIE_RATIO;
  if (best.score >= ANSWER_THRESHOLD && !tied) return { kind: 'answer', faq: best.faq };
  return {
    kind: 'suggest',
    faqs: ranked.filter((r) => r.score >= SUGGEST_THRESHOLD).slice(0, 3).map((r) => r.faq),
  };
}

/** True when safety checks would stop an FAQ with this question from ever being used. */
export function isBlockedBySafety(question: string, lang: LanguagePack): boolean {
  return ['crisis', 'urgent', 'clinical'].includes(decide(question, [], lang).kind);
}

function stem(word: string, suffixes: string[]): string {
  for (const suffix of suffixes) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 3) {
      return word.slice(0, -suffix.length);
    }
  }
  return word;
}

function stems(text: string, lang: LanguagePack): Set<string> {
  const words = normalize(text).split(' ');
  return new Set(
    words.filter((w) => w && !lang.stopwords.has(w)).map((w) => stem(w, lang.suffixes)),
  );
}

/** Exact match, or one typo in words long enough for that to be safe. */
function has(words: Set<string>, word: string): boolean {
  if (words.has(word)) return true;
  return word.length >= 5 && [...words].some((w) => w.length >= 5 && isOneEditApart(w, word));
}

/**
 * Scores each FAQ from 0 to 1: the share of the question's words it covers,
 * where rare words count more than common ones.
 */
function rank(text: string, faqs: Faq[], lang: LanguagePack): { faq: Faq; score: number }[] {
  const query = [...stems(text, lang)];
  if (query.length === 0) return [];

  const docs = faqs.map((faq) => ({
    faq,
    main: stems([faq.question, ...faq.keywords].join(' '), lang),
    answer: stems(faq.answer, lang),
  }));
  const weight = new Map(
    query.map((word) => {
      const found = docs.filter((d) => has(d.main, word)).length;
      return [word, Math.log(1 + docs.length / (found + 0.5))] as const;
    }),
  );
  const total = [...weight.values()].reduce((a, b) => a + b, 0);

  return docs
    .map(({ faq, main, answer }) => {
      let covered = 0;
      for (const word of query) {
        const w = weight.get(word)!;
        if (has(main, word)) covered += w;
        else if (has(answer, word)) covered += w * ANSWER_TEXT_WEIGHT;
      }
      return { faq, score: covered / total };
    })
    .sort((a, b) => b.score - a.score);
}
