# Tool Choices

## Summary

React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui (Base UI) + TanStack Query + React Hook Form + Zod + Zustand + Axios. Guiding principle: few moving parts, strong typing, accessible by default, quick to match the Figma, safe against the API's gaps (undocumented response bodies).

---

## The Stack at a Glance

| Layer | Tool | Version | Why |
|-------|------|---------|-----|
| Framework | React | 19.3.1 | Modern, stable, both apps behind login so SSR isn't needed |
| Build tool | Vite | 8.4.0 | Instant dev server, tiny config, fast production build |
| Language | TypeScript | 6.0.3 | Strict mode catches API payload mistakes |
| Styling | Tailwind CSS | 4.3.5 | Utility-first, design tokens in CSS, dark mode ready, no CSS file sprawl |
| Components | @base-ui/react (shadcn) | 1.9.0 | Accessible primitives I own and can restyle to the Figma |
| Routing | react-router-dom | 7.18.7 | Data router, nested layouts, route guards, errorElement, URL-driven state |
| Server state | @tanstack/react-query | 5.108.4 | Caching, deduping, loading/error/retry, placeholderData, invalidation |
| Forms | react-hook-form | 7.92.0 | Uncontrolled inputs, many forms (auth, KYC, wallet, beneficiary) |
| Validation | zod | 4.6.7 | One schema gives validation + types; Zod 4 is faster and smaller |
| Form resolvers | @hookform/resolvers | 7.0.10 | Connects RHF to Zod |
| Client state | zustand | 5.1.0 | Tiny, no provider boilerplate; auth token + UI modal store |
| HTTP | axios | 1.22.0 | Interceptors for bearer token, 401 handling on protected routes |
| Icons | lucide-react | 1.87.0 | Consistent, tree-shakeable |
| Toasts | sonner | 2.0.8 | Accessible, lightweight, works with next-themes |
| Theming | next-themes | 0.4.6 | Dark/light mode support for sonner |
| Component variants | class-variance-authority | 0.7.1 | Type-safe variant props for UI primitives |
| Class merging | cn | 0.5.2 | Tiny `clsx` + `tailwind-merge` wrapper used everywhere |
| Animations | tw-animate-css | 1.4.0 | Imported in `index.css` for shadcn transitions |
| Fonts | @fontsource-variable/geist, @fontsource-variable/arimo | 5.3.0 | Variable fonts loaded via CSS `@import` |
| Dev tools | eslint, typescript-eslint, react-hooks, react-refresh | latest | Flat config, strict TS, hooks rules, fast refresh |
| Hosting | Vercel / Netlify | — | SPA rewrites via `vercel.json` / `public/_redirects` |

---

## Detailed Choices

### Framework and build tool: React 19 + TypeScript + Vite

**What I used:** React 19.3.1, TypeScript 6.0.3 (strict mode, project references), Vite 8.4.0 with `@vitejs/plugin-react`.

**Why:** Both the customer app and the admin dashboard sit behind login, so SSR/SEO isn't needed. Vite gives instant HMR and a minimal config file. TypeScript strict mode (`noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`) catches API payload mistakes at compile time.

**Alternatives considered:**
- Next.js: adds SSR complexity and a larger bundle for no benefit here.
- Create React App: deprecated.
- Remix: also SSR-first; overkill for a pure SPA.

**Trade-off:** No SSR means no SEO for landing page, but the landing page is public and static enough that it could be pre-rendered later if needed.

---

### Styling: Tailwind CSS v4 with design tokens in `src/index.css`

**What I used:** Tailwind CSS 4.3.5 via `@tailwindcss/vite` plugin. All colours, radii, fonts, and brand tokens are defined in `src/index.css` using `@theme inline` and CSS variables. Fonts are imported via `@import "@fontsource-variable/geist"` and `@import "@fontsource-variable/arimo"`.

**Why:** Fast to match the Figma — spacing, colours, and typography map 1:1 to design tokens. Dark mode is a single `dark` variant on the HTML element. No CSS file sprawl; co-located styles stay with components.

**Alternatives considered:**
- CSS Modules: more files, no design-system tokens.
- styled-components / Emotion: runtime overhead, larger bundle.
- MUI / Chakra: heavy, opinionated, harder to match a custom Figma exactly.

**Trade-off:** Utility classes can make JSX verbose; mitigated by extracting repeated patterns into shared components (`Button`, `Card`, `Input`, etc.).

---

### Components: shadcn/ui (Base UI) + custom components

**What I used:** `@base-ui/react` 1.9.0 primitives (Dialog, Select, Tabs, Table, DropdownMenu, Sheet, etc.) copied into `src/components/ui/`. Custom components built on top: `Modal` (two implementations — legacy API uses a `div` with `role="dialog"`, new API uses Base UI Dialog which also renders a `div` with `role="dialog"`), `OtpInput`, `GoalBar`, `Pagination`, `TransactionTable`, `PageHeader`, `FormField`, `SelectField`, `StatCard`, `Skeleton`, `StatusPill`, `TableFooter`, `TableStateRows`.

**Why:** Components are copied into the repo so I own the markup and can restyle them to the Figma exactly. Base UI provides accessible primitives (ARIA, focus management) out of the box. Both Modal implementations provide focus trapping and Esc handling.

**Alternatives considered:**
- MUI / Ant Design: heavy, hard to customise to a specific Figma.
- Radix UI directly: more boilerplate; shadcn/Base UI already wraps it.
- Headless UI: similar, but Base UI's API felt cleaner for Dialog/Select.

**Trade-off:** More code to maintain than a kit, but full control over look and feel.

---

### Routing: React Router v7 (data router)

**What I used:** `createBrowserRouter` in `src/routes/index.tsx`. Nested layouts: `AppShell` (customer) and `AdminShell` (admin). Route guards: `ProtectedRoute` (checks auth store for user role), `AdminRoute` / `RequireAdmin` (checks admin role). `errorElement` on each tree for error boundaries. URL-driven state: filters, tabs, pagination, and the open transaction drawer all live in search params via `useSearchParams` and the `useListPage` hook.

**Why:** Data router gives loaders/actions if needed later, but the main win is nested layouts + guards + error boundaries with almost no boilerplate. URL state makes refresh and shared links work.

**Alternatives considered:**
- TanStack Router: newer, but React Router v7 is stable and familiar.
- Wouter / Navigo: too minimal for nested layouts and guards.

**Trade-off:** Router bundle size is larger than minimal routers, but the feature set justifies it.

---

### Server state: TanStack Query v5

**What I used:** `@tanstack/react-query` 5.108.4. One `QueryClient` in `App.tsx`. Per-feature hooks in `src/api/hooks/` (`useDashboardSummary`, `useCashFlow`, `useTransactions`, `useDestinations`, `useAdminUsers`, etc.). `placeholderData: keepPreviousData` on paginated lists so the previous page stays visible while fetching the next. Invalidation after mutations (`queryClient.invalidateQueries({ queryKey: ['wallets'] })`) in wallet create, move funds, delete beneficiary, etc.

**Why:** Caching, request deduping, loading/error/retry states, and stale-while-revalidate are exactly what the dashboard and lists need. Keeps server state out of Zustand.

**Alternatives considered:**
- Redux Toolkit Query: more boilerplate, larger bundle.
- SWR: similar, but TanStack Query's mutation + invalidation API is more ergonomic for this app.
- Hand-rolled `useEffect` + fetch: no caching, no deduping, more bugs.

**Trade-off:** Learning curve for v5's new API, but the payoff is immediate.

---

### Forms and validation: React Hook Form + Zod (+ @hookform/resolvers)

**What I used:** `react-hook-form` 7.92.0 with `zodResolver` from `@hookform/resolvers/zod` 7.0.10. Zod 4.6.7 for schemas. Forms: signup, login, verify email, set password, KYC profile, KYC identity (BVN/NIN + international upload), liveness, wallet create/edit, move funds, beneficiary create/edit, split rule create/edit, admin login, admin settings (personal, password), profile (personal, income, password).

**Why:** Uncontrolled inputs perform well on large forms. One Zod schema gives both runtime validation and TypeScript types (`z.infer<typeof schema>`). Zod 4 is faster and smaller than v3. Resolver integration is zero-boilerplate.

**Alternatives considered:**
- Formik + Yup: larger, slower, more render churn.
- React Hook Form + Valibot: Valibot is smaller but Zod 4 closed the gap and has better TS inference.
- Native form handling: too much boilerplate for 15+ forms.

**Trade-off:** `watch()` in effects triggers React Compiler warnings (known incompatibility), but the forms work correctly. Accepted for now.

---

### Client state: Zustand

**What I used:** `zustand` 5.1.0. Two stores: `src/store/auth.store.ts` (token, user, role, onboarding — persisted to localStorage via `persist` middleware) and `src/store/ui.store.ts` (modal name: account, signout, onboarding). Server data deliberately stays in TanStack Query.

**Why:** Tiny (1 KB), no provider boilerplate, simple API. Auth token persistence across reloads is a one-liner.

**Alternatives considered:**
- Redux Toolkit: overkill for two small slices.
- React Context + useReducer: more boilerplate, no persistence helper.

**Trade-off (security):** The token is persisted in `localStorage`, which is simple but exposed to XSS. `httpOnly` cookies would be stronger but need backend support (SameSite, CSRF, secure flag). Accepted for this assessment.

---

### HTTP: Axios with interceptors

**What I used:** `axios` 1.22.0. `src/api/client.ts` creates an instance with `baseURL` from `VITE_API_URL`. Request interceptor attaches `Authorization: Bearer <token>` from the auth store. Response interceptor handles 401 on protected routes (redirects to login) but ignores 401 on public auth routes (login, signup, verify, password).

**Why:** Interceptors are the cleanest way to attach the token and handle 401 globally. Familiar API, good TS support.

**Alternatives considered:**
- `fetch` + wrapper: more boilerplate for interceptors.
- `ky`: nice, but Axios is already familiar and the interceptor pattern is exactly what's needed.

**Trade-off:** Axios adds ~13 KB gzipped. Acceptable for the convenience.

---

### Charts: Custom CSS/SVG chart

**What I used:** `src/features/dashboard/CashFlowChart.tsx` (vertical grouped bars, SVG rects with height proportional to value) and `src/features/dashboard/SalaryPartition.tsx` (donut via SVG stroke-dasharray circles). Keyboard-focusable bars with `aria-label`, `aria-live` region for the active month tooltip.

**Why:** Only two simple charts. A chart library (Recharts, Chart.js) would add 50–100 KB for features I don't need. Full control to match the Figma exactly. No runtime dependency.

**Alternatives considered:**
- Recharts: ~60 KB, declarative, but harder to get the exact grouped-bar + donut look.
- Chart.js: ~50 KB, canvas-based, less accessible.
- Tremor: built on Recharts, same bundle cost.

**Trade-off:** More code to maintain (axis, tooltips, responsiveness), but the bundle stays small and the charts are fully accessible.

---

### Icons: lucide-react

**What I used:** `lucide-react` 1.87.0. Tree-shakeable, consistent stroke weight, 40+ icons used across the app.

**Why:** Standard choice, works well with Tailwind sizing classes.

---

### Resilience to undocumented API responses

**What I used:** `src/lib/pick.ts` — `pick()`, `num()`, `text()`, `list()` defensive readers that try multiple likely paths. Per-endpoint normalizers in `src/api/endpoints/*.ts` (e.g., `normalize()`, `readWallet()`, `readBeneficiary()`, `mapRule()`). Dev-only `console.debug('[api] label', res.data)` in every endpoint so the raw shape is visible while developing.

**Why:** The Swagger docs describe request bodies but not response bodies. Field names differ from the spec (e.g., `accessToken` vs `token`, nested `salaryAccount.balance` vs `balance.amount`). Defensive readers keep the UI working while the API evolves; dev logging makes verification easy.

**Trade-off:** Values silently default (0, "", []) if the shape differs completely. Mitigated by dev logging and the fact that the API is stable enough for the assessment.

---

### Money handling

**What I used:** `src/lib/format.ts` — `koboToNaira(kobo) = kobo / 100`, `formatNaira()` uses `Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' })`, `formatCompactNaira()` uses `notation: 'compact'`. All amounts from the API are in kobo; formatting is centralised.

**Why:** Single source of truth for currency formatting. `Intl` handles locale-aware grouping and the ₦ symbol correctly.

---

### Accessibility approach

- Labelled form controls (`<label htmlFor>`, `aria-describedby` for errors)
- `aria-live="polite"` for async results (toasts, verification status, export)
- Semantic tables with `<th scope="col">`, `role="tablist"`/`role="tab"`/`role="tabpanel"` for tabs
- Modals: both legacy API (`div[role="dialog"]`) and new API (Base UI Dialog, which also renders `div[role="dialog"]`) provide focus trapping, Esc handling, and backdrop
- Status shown as text + icon, not colour only (e.g., "Verified" + green pill)
- Visible focus rings (`focus-visible:outline-2 focus-visible:outline-brand`)
- Keyboard-operable: tables, tabs, modals, drawers, dropdowns
- Key animations respect `prefers-reduced-motion` (modal open/close, transitions use `duration-100`)

---

### Tooling

- **ESLint** (flat config): `eslint` 10.15.0, `typescript-eslint` 8.73.0, `eslint-plugin-react-hooks` 7.1.1, `eslint-plugin-react-refresh` 0.5.8. No Prettier in the repo (formatting via ESLint/editor).
- **TypeScript**: project references (`tsconfig.json` → `tsconfig.app.json` + `tsconfig.node.json`), strict flags (`noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `verbatimModuleSyntax`).
- **Vite**: 8.4.0 with React plugin and Tailwind plugin.
- **No testing framework** in the repo (see Future Work).

---

### Hosting

- **Vercel**: `vercel.json` with SPA rewrite (`/* → /index.html`). Framework preset: Vite. Build command: `npm run build`. Output: `dist`. `VITE_API_URL` set in project settings.
- **Note:** `VITE_` variables are baked at build time — redeploy after changing them. Backend CORS must allow the deployed origin.

---

### Version control

- Git / GitHub. `.gitignore` excludes `node_modules`, `dist`, `.env`, `.env.local`, `*.log`, editor folders.

---

## What I Deliberately Did Not Use (and Why)

| Tool | Reason |
|------|--------|
| Next.js / SSR | Both apps behind login; no SEO need; adds complexity |
| Redux / Redux Toolkit | Zustand + TanStack Query cover client + server state with less boilerplate |
| MUI / Ant Design / Chakra | Heavy, opinionated, harder to match a custom Figma |
| Chart library (Recharts, Chart.js) | Only 2 simple charts; custom CSS/SVG is smaller and fully controllable |
| Testing framework (Vitest, Playwright, RTL) | Not required for the assessment; listed under Future Work |
| React Query DevTools | Dev-only, not in production bundle |
| `shadcn` CLI (runtime) | It's a code generator; the components are already in `src/components/ui/` |
| `@tanstack/react-table` | Installed but not used; tables are simple semantic `<table>` elements |
| `tw-animate-css` | Imported in CSS but not directly used in TSX; provides keyframes for shadcn transitions |

---

## Trade-offs and Limitations

- **Token in localStorage** — simple but XSS-exposed; `httpOnly` cookies would be stronger (needs backend).
- **Defensive API readers** — values silently default if the response shape diverges; mitigated by dev logging.
- **No automated tests** — unit/integration/E2E tests are future work.
- **Custom charts limited to bar + donut** — extending to line/area would need more code.
- **React Compiler warnings on `watch()`** — known incompatibility with RHF; forms work correctly.
- **Admin pay-in endpoint assumed** — `POST /admin/users/:id/pay-in` not confirmed in Swagger; UI shows clear message if unsupported.
- **Percentage rules apply to current balance** — PRD says original salary; UI follows API behaviour.
- **No PDF export** — API only has CSV; client-side receipt is generated for single transactions.
- **Bundle size** — main chunk ~920 KB minified (~280 KB gzipped); code-splitting per route is future work.

---

## AI Assistance

<CONFIRM_AI_USAGE_STATEMENT>
I used AI coding assistants (Claude and the coding agent in my editor) to speed up scaffolding, boilerplate, and repetitive patterns (form schemas, API normalizers, component variants). I reviewed, ran, and adjusted all output against the Figma designs and the live API. I made the final architectural decisions and code choices.
</CONFIRM_AI_USAGE_STATEMENT>
