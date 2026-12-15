# PaySplit — Web App

PaySplit splits a user's salary automatically the moment it lands. Each user gets a dedicated salary account; their **split rules** send fixed amounts or percentages to **savings wallets** and **beneficiaries** (family, bills) on every payday.

This repository is the web frontend: a single-page app that talks to the PaySplit API (`/api/v1/*`).

**Live URL:** [https://paysplittn.vercel.app](https://paysplittn.vercel.app)

**What's in it:**
- **User app:** sign-up with email verification and password setup, login and password reset, KYC (profile, BVN/NIN or international ID, camera liveness selfie), the dashboard, transactions with receipts and CSV export, wallets and beneficiaries, split rules, profile and notification settings, and in-app notifications.
- **Admin portal (`/admin`):** dedicated admin sign-in (`/admin/login`), platform overview metrics, user management and verification review (with per-user wallets, beneficiaries, split rules, and transactions tabs), salary payments monitoring, and admin settings.
- **Appearance:** light, dark, and system theme support (`ThemeToggle`), applied pre-paint to avoid flashing.

---

## Setup

**Requirements:** Node.js `20.19+` or `22.12+` (required by Vite 8) and npm.

```bash
git clone <repo-url>
cd PaySplit_Talent_Nation
npm install
cp .env.examples .env    # then fill in the values below
```

### Environment variables

All variables are read at **build time** (Vite inlines them), so rebuild after changing them.

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Yes | API origin, e.g. `https://api.paysplit.ng`. Also added to the Content-Security-Policy `connect-src`. |
| `VITE_SITE_URL` | No | Public site origin, no trailing slash. Used for the canonical URL, Open Graph tags, `robots.txt`, and `sitemap.xml`. Defaults to `https://paysplittn.vercel.app`. |
| `VITE_SUPPORT_EMAIL` | No | Shows "Contact support" links (landing footer, profile). Hidden when empty. |
| `VITE_IDLE_TIMEOUT_MINUTES` | No | Signs users out after this many minutes without activity. Default `15`. |
| `VITE_ENABLE_SALARY_SIMULATION` | No | Shows the dev-only "Simulate salary credit" form. The backend also needs `PAYMENTS_SIMULATION=true`. |
| `VITE_ALLOW_SELFIE_UPLOAD` | No | Lets KYC liveness accept an uploaded photo when the camera fails. **Keep `false` in production:** a stored photo defeats the liveness check. |

---

## How to run

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload at http://localhost:5173 |
| `npm run build` | Type-checks, then builds to `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm test` | Runs the unit tests once (Vitest) |
| `npm run test:watch` | Runs the tests in watch mode |
| `npm run typecheck` | TypeScript only (`tsc -b`, strict mode) |
| `npm run lint` | ESLint |

Before pushing, run `npm run lint && npm test && npm run build`.

### Deploying

`dist/` is a static site. The host must:

1. **Rewrite unknown paths to `/index.html`** so client-side routes such as `/app/transactions` and `/admin` work on refresh. `vercel.json` is already included for Vercel deployments.
2. **Send the security headers** in [`public/_headers`](public/_headers). Netlify and Cloudflare Pages read that file as-is; on Vercel, Nginx or S3/CloudFront, copy the same headers into the host's config. `frame-ancestors` and HSTS can't be set from the HTML, so this step matters.
3. **Cache** `/assets/*` forever (file names are content-hashed) and **not** cache `index.html`.

---

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19, TypeScript 6 (strict) |
| Build | Vite 8 with `@vitejs/plugin-react` |
| Routing | React Router 7 (data router, lazy-loaded routes) |
| Server state | TanStack Query 5 |
| HTTP | Axios |
| Forms and validation | React Hook Form, Zod 4, `@hookform/resolvers` |
| Styling | Tailwind CSS 4, with design tokens in `src/styles/globals.css` |
| Toasts | Goey Toast |
| Icons | Lucide (`lucide-react`) and custom brand SVGs |
| Font | Inter Variable, hosted with the app via `@fontsource-variable/inter` |
| Testing | Vitest, Testing Library, jsdom |
| Linting | ESLint 10, `typescript-eslint`, `react-hooks`, `react-refresh` |

---

## Project structure

```
src/
  app/                 Router, root layout (titles, toasts), theme provider (`ThemeContext`), error and 404 pages, providers
  components/
    layout/            AppShell: header, navigation, skip link
    ui/                Shared primitives: Button, FormInput, FormSelect / Combobox (searchable
                       dropdowns), MoneyInput, FormAlert, CornerDialog, ThemeToggle…
  features/<feature>/  One folder per domain: auth, kyc, dashboard, transactions, wallets,
    api/               beneficiaries, destinations, split-rules, setup, profile, notifications, admin…
      *.api.ts         HTTP calls (one function per endpoint)
      *.normalize.ts   Turn raw API responses into the shapes the UI uses
      *.queries.ts     TanStack Query hooks: query keys, cache invalidation, toast messages
    components/        Feature UI
    pages/             Route components
    types/             Request/response and view-model types
  lib/                 Cross-cutting code: api-client, api-error, money, query-client,
                       token-storage, use-dialog, pick helpers
  styles/globals.css   Tailwind theme: colour tokens, animations, reduced-motion rules
public/                Favicon and app icons, OG image, web manifest, _headers
```

---

## Approach

### Data flow

```
Page / component  →  *.queries.ts hook  →  *.api.ts  →  apiClient (axios)  →  PaySplit API
                     (cache, invalidation,             (auth header,
                      toasts via meta)                  error normalisation)
```

- **Components never call axios directly.** They use query and mutation hooks, which own the cache keys and decide what to refetch after each change. For example, moving funds refreshes wallets, the dashboard, the salary account and transactions.
- **Normalisers protect the UI from API shape changes.** Many response bodies aren't documented, so each `*.normalize.ts` reads values through `pickString` / `pickNumber`, which accept alternative names (`balance` or `availableBalance`, `category.name` or `categoryName`). A backend rename is then a one-line fix.

### Money

The API stores every amount in **kobo** (₦1 = 100 kobo). Forms work in naira, and the conversion happens only at the API boundary through `src/lib/money.ts` (`nairaToKobo`, `formatKobo`, `parseNaira`…). Never do money arithmetic on formatted strings or floating-point naira.

### Errors and feedback

- **One error type.** Every failed request rejects with an `ApiError` (`src/lib/api-error.ts`) carrying `status`, an optional business `code` (e.g. `ACCOUNT_SETUP_INCOMPLETE`) and every server message. Offline and timeout failures get `status: 0` and a readable message.
- **Retries.** Network and 5xx failures retry once; 4xx errors never do.
- **Form errors** show inline with `<FormAlert error={mutation.error} />`, which lists every validation message.
- **Success toasts are declared on the mutation**, not in components:
  ```ts
  useMutation({ mutationFn, meta: { successMessage: 'Wallet created' } })
  ```
  A single `MutationCache` handler in `src/lib/query-client.ts` shows them. Use `meta.errorToast` only for background actions that have no form to show an error in.
- **Stale data.** If a background refresh fails while data is already on screen, a toast says the numbers may be out of date.
- **Crash screens.** Rendering errors show a recovery screen (`RouteErrorPage`) instead of a stack trace. Unknown URLs get a real 404 page.

### Authentication and sessions

- The access token lives in `localStorage` when "Remember for 30 days" is ticked, otherwise in `sessionStorage`. The signup setup token only lives for the tab (`src/lib/token-storage.ts`).
- On load, `/auth/me` restores the session. A **401** on a request that used the stored token ends the session. Any other failure (offline, 5xx) shows a "Try again" screen instead of logging the user out.
- Route guards (`RouteGuards.tsx`): `GuestRoute` for public pages, `ProtectedRoute` for `/app/*` (it remembers where the user was going and returns them after login), `AdminGuestRoute` for `/admin/login`, and `AdminRoute` for `/admin/*` (checks `isAdminRole`).
- **Inactivity logout** (`useIdleLogout`) ends signed-in sessions after `VITE_IDLE_TIMEOUT_MINUTES`, kept in sync across tabs.

### Security

- A strict **Content-Security-Policy** is added to `index.html` in production builds only (`vite.config.ts`); Vite's dev server needs an inline script.
- Clickjacking protection, HSTS, `nosniff`, Referrer-Policy and Permissions-Policy (camera limited to this origin) are in `public/_headers`.
- No `dangerouslySetInnerHTML`. The printable receipt escapes every value.
- Post-login redirects only go to paths under `/app`, so a crafted link can't send users to another site.

### Performance

- **Each page is its own chunk**, loaded on navigation. The landing page doesn't download the dashboard or the KYC camera code, and Zod / React Hook Form only load on pages with forms.
- The landing image is responsive WebP (32 KB on phones, 62 KB on desktop) loaded with `fetchpriority="high"`. Fonts are hosted with the app, so no request goes to a third party before first paint.
- Query results are reused for 30 seconds (`staleTime`) and don't refetch on window focus. Notifications poll every 60 seconds.

### Accessibility

- **Dialogs** use `useDialog` (`src/lib/use-dialog.ts`). Focus moves into the dialog when it opens (to an element marked `data-autofocus`, else the first field), Tab stays inside, Escape closes only the top dialog, and focus returns to the trigger on close. Confirmation dialogs focus **Cancel**, so Enter never confirms a destructive action.
- **Dropdowns are searchable.** `FormSelect` renders a `Combobox` (ARIA 1.2 combobox + listbox): type to filter (case- and accent-insensitive), ↑/↓, Home/End, Enter, Escape. A hidden native `<select>` underneath keeps `{...register('field')}` and `value`/`onChange` working unchanged. Use `Combobox` directly for compact pickers such as the phone dialling code. Don't add raw `<select>` elements.
- **Form fields** link their error and hint text with `aria-describedby`, and mark invalid input with `aria-invalid`.
- There's a skip link, labelled navigation with `aria-current`, a visible focus ring on every control, a 40–44 px minimum for icon buttons, and text that meets WCAG AA contrast.
- **Motion.** `prefers-reduced-motion` turns off animations and transitions (loading spinners keep turning). The dashboard carousel stops rotating and only announces changes the user makes.

### Responsive design

The UI is mobile-first with Tailwind breakpoints. Below `md` the main navigation becomes a scrollable strip. Below `sm` the data tables (transactions, ledgers, beneficiaries, split rules) become stacked cards instead of scrolling sideways.

### SEO

- Meta description, Open Graph and Twitter tags, a canonical URL, a web manifest, `robots.txt`, and `sitemap.xml` (generated at build time by `vite.config.ts` using `VITE_SITE_URL`, defaulting to `https://paysplittn.vercel.app`).
- `sitemap.xml` indexes the public routes (`/`, `/login`, `/signup`, `/forgot-password`).
- Each page sets its own `<title>` through the route's `handle.title`.
- Signed-in, verification, and admin pages carry `noindex` (`RouteHandle.noindex`), and `/app`, `/admin`, `/welcome`, `/verify-email`, and `/set-password` are disallowed in `robots.txt`.

### Styling and theming

Use the theme tokens in `src/styles/globals.css` rather than hex values: `text-ink`, `text-ink-muted`, `bg-brand`, `border-border-subtle`, `bg-danger-soft`… Enter animations are tokens too: `animate-dialog-in`, `animate-drawer-in`, `animate-menu-in`, `animate-page-in`.

Light, dark, and system themes are managed by `ThemeProvider` (`src/app/ThemeContext.tsx`) and persisted under `paysplit_theme` in `localStorage`. A small inline script in `index.html` applies the `.dark` class before first paint.

### Testing

Tests sit next to the code they cover (`*.test.ts` / `*.test.tsx`). Unit tests cover logic where mistakes are costly: money conversion and formatting, API error parsing, and the response normalisers. Component tests (jsdom + Testing Library, opted in per file with `// @vitest-environment jsdom`) cover the searchable dropdown together with react-hook-form.

---

## Adding a feature: checklist

1. Add the endpoint to `features/<x>/api/<x>.api.ts`. If the response shape is uncertain, normalise it in `<x>.normalize.ts`.
2. Add a query or mutation hook in `<x>.queries.ts`: invalidate the affected keys and set `meta.successMessage` for user actions.
3. Add the page in `features/<x>/pages/` and register it in `src/app/router.tsx` with `page(path, lazyImport, { title, noindex })`.
4. Show form errors with `FormAlert`, and build modals on `Modal` / `CornerDialog` / `ConfirmDialog` (or `useDialog`).
5. Style with theme tokens and check the layout below `sm`.
6. Add tests for any money or parsing logic.
