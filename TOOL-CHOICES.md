# PaySplit: Tool and Framework Choices

## Summary

PaySplit is a React and TypeScript single-page application. Vite builds and serves it, React Router provides route-level code splitting, TanStack Query manages API/server state, and Tailwind CSS supplies the visual system. The project uses a feature-based structure so authentication, dashboard, KYC, transactions, destinations, split rules, wallets, profile, and notifications can evolve independently.

## Framework and Core Platform

| Choice | Where it is used | Why it was chosen |
| --- | --- | --- |
| **React 19** | Page components, feature components, and shared UI primitives | The application is component-oriented and benefits from React's declarative rendering, hooks, route-level lazy loading, and the mature ecosystem available to a frontend team. React 19 also allows the root layout to manage document metadata with React-rendered `<title>` and `<meta>` elements. |
| **TypeScript 6** | All application source in `src/` | Strict typing makes API payloads, request models, money helpers, and feature view models explicit. It reduces shape-related mistakes and improves editor navigation and refactoring across a large feature-based codebase. |
| **Vite 8** | Development server and production bundling | Vite gives fast local starts and focused build configuration. The project uses it to integrate React and Tailwind, generate metadata and sitemap assets, and add a production Content-Security-Policy. |

## Libraries and Tools

| Choice | Where it is used | Why it was chosen |
| --- | --- | --- |
| **React Router 7** | `src/app/router.tsx`, route guards, layout, and 404/error handling | It provides browser routing and nested layouts while supporting per-page lazy imports. This keeps signed-in, public, and admin areas distinct and allows every page to load as a separate chunk. |
| **TanStack React Query 5** | `src/features/**/**/*.queries.ts` and `src/lib/query-client.ts` | API data is server state rather than local component state. React Query provides cache keys, loading/error states, retries, cache invalidation, background refresh behavior, and mutation coordination. Invalidation is centralized in feature query hooks, for example after wallet or salary changes. |
| **Axios** | `src/lib/api-client.ts` | A single configured Axios client supplies the API base URL, timeout, common headers, bearer authentication, and response-level error normalization. This avoids repeated HTTP setup across feature APIs. |
| **React Hook Form** | Form-heavy flows such as setup, profile, split rules, beneficiaries, and authentication | It keeps form state and validation focused without unnecessary component rerenders. It also works with the project's custom searchable form controls and accessible native fallback behavior. |
| **Zod 4** | Form and boundary validation through `@hookform/resolvers` | Zod provides declarative schemas and typed validation results. The resolver integration connects these schemas to React Hook Form, while TypeScript keeps form values and domain types aligned. |
| **`@hookform/resolvers`** | Schema resolver integration | This small adapter is the explicit bridge between Zod validation and React Hook Form, keeping validation code framework-aware but still separate from UI components. |
| **Tailwind CSS 4** | Layout and component styling | Utility classes support a mobile-first responsive UI and make repeated spacing, typography, layout, and color patterns consistent. Tailwind's Vite integration and CSS theme tokens avoid a large custom build pipeline. |
| **Tailwind theme tokens** | `src/styles/globals.css` | Custom CSS variables such as `brand`, `ink`, `border-subtle`, and animation names create a stable design language. Components can use semantic utilities instead of scattered hexadecimal values. |
| **Goey Toast** | Mutation success/error feedback and background refresh errors | The toast library is mounted once in `RootLayout` and invoked centrally from the React Query caches. Mutation metadata keeps success and error messages out of API and form components, while the toast UI remains consistent across features. |
| **Inter Variable** | Global font through `@fontsource-variable/inter` | Hosting Inter with the application removes a third-party font request and gives the UI a compact, readable variable font. |
| **Vitest** | `src/**/*.test.{ts,tsx}` | Vitest was chosen for fast unit and component test execution, native TypeScript support, and easy Vite alignment. It is used to test costly logic such as money conversion, API errors, response normalization, and UI behavior. |
| **Testing Library** | React component tests | Testing Library encourages tests based on accessible roles and user-visible behavior. It pairs with `@testing-library/user-event` for realistic keyboard and form interactions. |
| **jsdom** | Component-test environment | jsdom is enabled for tests that need a browser-like DOM, including the searchable form select and react-hook-form integration. Pure logic tests remain in the faster default Node environment. |
| **ESLint 10** | Source linting | ESLint catches issues before tests or production builds. The project config combines the base JavaScript rules with TypeScript, React Hooks, and React Refresh awareness. |
| **TypeScript ESLint** | TypeScript lint integration | It applies lint rules to typed TypeScript source while retaining the remaining JavaScript/TypeScript ecosystem rules. |
| **React Hooks ESLint plugin** | Hook usage validation | It helps prevent dependency-array and hook-order mistakes in the many query hooks and custom hooks used by the application. |
| **React Refresh ESLint plugin** | Development fast-refresh safety | It warns when module exports would interfere with React Fast Refresh behavior. |

## Architectural Choices

### Feature-based organization

Source code is organized under `src/features/<feature>` rather than by only component type. Each feature separates API calls, TanStack Query hooks, normalizers, types, components, and route pages. This makes domain boundaries visible and allows a feature to own its data transformations and cache invalidation.

Shared application concerns live in `src/app`, reusable layout and UI primitives live in `src/components`, and cross-cutting utilities live in `src/lib`.

### API boundary and normalization

Components do not call Axios directly. Feature `*.api.ts` files own endpoints, `*.queries.ts` files own cache keys and mutations, and `src/lib/api-client.ts` owns transport behavior. Normalizer functions protect the UI by converting raw backend shapes into stable application types.

The HTTP response path also converts failures into one `ApiError` shape. This gives forms, route guards, retries, toasts, and background refresh handling consistent status and message behavior.

### Money handling

API amounts are stored in kobo. Conversion to and from naira is deliberately isolated in `src/lib/money.ts`, with all real money arithmetic performed using integer kobo values rather than formatted strings or floating-point naira values.

### Routing and performance

React Router route components are lazy-loaded. Public pages do not load signed-in dashboard, KYC, or wallet code, and KYC forms, Zod, and React Hook Form are kept within the routes that need them. React Query caches successful reads for 30 seconds and notifications poll at a separate interval.

### Security and delivery

Vite adds a production CSP, while `public/_headers` supplies deployment-level clickjacking, HSTS, MIME-sniffing, referrer, and permissions policy headers. The application builds metadata, robots, and sitemap output around `VITE_SITE_URL`, and route guards prevent public access to signed-in and admin areas.

### Accessibility

Reusable controls include dialog focus management, top-dialog Escape behavior, trigger focus restoration, a searchable combobox, keyboard navigation, linked form hints/errors, skip navigation, visible focus rings, reduced-motion handling, and responsive stacked layouts. These behaviors are centralized so new features inherit the same baseline instead of recreating it.

## Build and Validation Commands

| Command | Tool | Purpose |
| --- | --- | --- |
| `npm run dev` | Vite | Start the local development server. |
| `npm run build` | TypeScript plus Vite | Run the project build and emit the production bundle. |
| `npm run typecheck` | TypeScript | Check all project references without emitting the app bundle. |
| `npm run lint` | ESLint | Check source for lint and React-specific issues. |
| `npm test` | Vitest | Run unit and component tests once. |
| `npm run test:watch` | Vitest | Run tests continuously during development. |
| `npm run preview` | Vite | Serve the production build locally for deployment checks. |

## Overall Rationale

The chosen stack is cohesive: Vite and React provide a fast modern frontend, TypeScript establishes reliable contracts, React Router owns navigation and route boundaries, TanStack Query owns remote state, and React Hook Form with Zod owns typed forms. Tailwind and shared primitives create visual and accessibility consistency, while Vitest and Testing Library verify the implementation. This combination was selected to keep a multi-domain financial UI maintainable, responsive, and safe without introducing a heavy server framework or a broad UI component library.
