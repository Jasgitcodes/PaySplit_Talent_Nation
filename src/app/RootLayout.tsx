import { Outlet, ScrollRestoration, useMatches } from 'react-router-dom';
import { GooeyToaster } from 'goey-toast';

/** Per-route metadata, set with `handle` in the router. */
export interface RouteHandle {
  title?: string;
  /** Keep the page out of search results (every signed-in page). */
  noindex?: boolean;
}

const SITE_NAME = 'PaySplit';
const DEFAULT_TITLE = 'PaySplit — Automate Your Salary Splits';

/** Wraps every route: document title, robots meta, scroll restoration and the toast region. */
export function RootLayout() {
  const matches = useMatches();
  const handles = matches.map((m) => (m.handle ?? {}) as RouteHandle);
  const title = [...handles].reverse().find((h) => h.title)?.title;
  const noindex = handles.some((h) => h.noindex);

  return (
    <>
      {/* React 19 hoists these into <head>. */}
      <title>{title ? `${title} · ${SITE_NAME}` : DEFAULT_TITLE}</title>
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <Outlet />
      <ScrollRestoration />
      <GooeyToaster
        position="top-right"
        richColors
        closeButton
        duration={5000}
        showTimestamp={false}
        sound={false}
        toastOptions={{ className: 'font-sans' }}
      />
    </>
  );
}

/** Shown on first load while a lazy route's code is downloading. */
export function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-subtle" role="status" aria-live="polite">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-brand border-t-transparent" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
