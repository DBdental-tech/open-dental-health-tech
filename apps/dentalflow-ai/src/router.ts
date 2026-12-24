import { useSyncExternalStore } from 'react';

export const ROUTES = ['dashboard', 'assistant', 'appointments', 'faqs', 'settings'] as const;
export type Route = (typeof ROUTES)[number];

/** Hash routes work from any static host or folder, with no server rules. */
export const href = (route: Route) => `#/${route}`;

export function navigate(route: Route) {
  window.location.hash = href(route);
}

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const name = hash.replace(/^#\/?/, '');
  return ROUTES.find((route) => route === name) ?? 'dashboard';
}
