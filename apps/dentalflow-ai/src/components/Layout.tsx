import {
  BookOpen,
  CalendarDays,
  LayoutDashboard,
  MessageCircle,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { useStorageFailed } from '../data/storage';
import { m } from '../i18n';
import { ROUTES, href, type Route } from '../router';

const icons: Record<Route, LucideIcon> = {
  dashboard: LayoutDashboard,
  assistant: MessageCircle,
  appointments: CalendarDays,
  faqs: BookOpen,
  settings: Settings,
};

/** Bottom bar on phones, icon rail on tablets, full sidebar on desktop. */
export function Layout({
  route,
  mainRef,
  children,
}: {
  route: Route;
  mainRef: Ref<HTMLElement>;
  children: ReactNode;
}) {
  const storageFailed = useStorageFailed();
  return (
    <div className="min-h-dvh md:pl-24 lg:pl-60">
      <button
        type="button"
        onClick={() => document.getElementById('main')?.focus()}
        className="sr-only z-40 rounded-lg bg-surface px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {m.common.skipToContent}
      </button>

      <aside className="fixed inset-x-0 bottom-0 z-20 bg-pine pb-[env(safe-area-inset-bottom)] text-white md:inset-y-0 md:right-auto md:flex md:w-24 md:flex-col md:pb-0 lg:w-60">
        <div className="hidden items-center gap-3 px-5 py-6 md:flex md:justify-center lg:justify-start">
          <img src="/favicon.svg" alt="" className="size-9" />
          <span className="hidden text-lg font-semibold tracking-tight lg:block">DentalFlow AI</span>
        </div>
        <nav aria-label={m.nav.label} className="md:flex-1 md:px-3">
          <ul className="flex md:flex-col md:gap-1">
            {ROUTES.map((item) => {
              const Icon = icons[item];
              return (
                <li key={item} className="min-w-0 flex-1 md:flex-none">
                  <a
                    href={href(item)}
                    aria-current={item === route ? 'page' : undefined}
                    className="flex min-h-15 flex-col items-center justify-center gap-1 text-xs font-medium text-white/75 transition-colors hover:text-white focus-visible:outline-white aria-[current=page]:bg-white/12 aria-[current=page]:text-white md:rounded-xl lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm"
                  >
                    <Icon size={20} aria-hidden />
                    {m.nav[item]}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className="hidden gap-2 px-5 py-6 text-sm text-white/75 lg:flex">
          <ShieldCheck size={18} aria-hidden className="mt-0.5 shrink-0" />
          {m.nav.localOnly}
        </p>
      </aside>

      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto max-w-6xl px-4 pt-6 pb-28 outline-none md:px-8 md:py-8"
      >
        {storageFailed && (
          <p role="alert" className="mb-6 rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
            {m.common.storageFailed}
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
