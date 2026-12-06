# PaySplit Web App

A fintech frontend that automatically splits a user's salary into wallets and beneficiaries by rules, with a customer app and an admin dashboard. This is the frontend only, built against the provided API at `https://paysplit-be-dev-14573850302.europe-west1.run.app/api/v1`.

## Tool choices

Stack: React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui (Base UI) + TanStack Query + React Hook Form + Zod + Zustand + Axios. Full rationale in [docs/TOOL-CHOICES.md](docs/TOOL-CHOICES.md).

## Live demo & links

- Live URL: https://paysplit-red.vercel.app/
- Demo video (3–5 min): https://drive.google.com/drive/folders/1WITWbztvEIsbXg9TCfkPnCy46LGpQjc_?usp=sharing
- API: https://paysplit-be-dev-14573850302.europe-west1.run.app/docs

## Features

### Customer app

- Landing page with hero and app-store links
- Sign up with email verification and password creation
- Login with remember-me and logout
- KYC onboarding: profile (country, phone), identity (BVN or NIN for Nigeria, international ID upload), webcam liveness
- Dashboard with cash-flow chart, salary partition, recent activity, wallet summary
- Transactions with filters (type, search), pagination, and receipt drawer
- Destinations: wallets (create, edit, move funds, delete, detail with transactions) and beneficiaries (create, edit, delete, bank resolution, detail with transactions)
- Split rules: list, create, edit, pause/resume, delete
- Setup checklist wizard (4 steps: income, wallet, recipient, rule)
- Profile & settings: personal details, income, account details, wallets, notifications, security, support
- 404 and error pages

### Admin

- Admin login
- Manage users: table with search, verification filter, pagination, pay-salary action (calls assumed endpoint)
- User detail tabs: transactions, split rules, wallets, beneficiaries, profile & verification (KYC checklist)
- Admin settings page
- Admin overview (placeholder)

## Tech stack and why

| Tool                                    | Purpose                            | Why I chose it                                                                          |
| --------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------- |
| React 19 + TypeScript + Vite            | Fast SPA setup                     | Both apps sit behind login so SSR isn't needed; strict types catch API payload mistakes |
| Tailwind CSS v4                         | Utility-first styling              | Fast to match the Figma with design tokens in CSS (`src/index.css`)                     |
| shadcn/ui (Base UI) + custom components | Accessible UI primitives           | Primitives I own and can restyle (`@base-ui/react`)                                     |
| React Router v7                         | Data router                        | Route guards (customer vs admin) and `errorElement`                                     |
| TanStack Query                          | Server state                       | Caching, loading/error/retry states, keeping previous page while paginating             |
| React Hook Form + Zod                   | Typed forms with schema validation | Many forms: auth, KYC, wallet, beneficiary                                              |
| Zustand                                 | Tiny auth/session store            | Persisted token and UI modal store                                                      |
| Axios                                   | HTTP client                        | Interceptors for bearer token and 401 handling                                          |
| lucide-react                            | Icons                              | Consistent, tree-shakeable                                                              |
| sonner                                  | Toast notifications                | Accessible, lightweight                                                                 |
| next-themes                             | Theme support                      | Dark/light mode ready                                                                   |
| class-variance-authority                | Component variants                 | Type-safe variant props for UI components                                               |

**Other notes:**

- Modals use `src/components/shared/Modal.tsx` which has two implementations: the legacy API uses a `div` with `role="dialog"` and the new API uses Base UI Dialog (which renders a `div` with `role="dialog"`). Both provide focus trapping and Esc handling.
- A custom SVG/CSS chart (`CashFlowChart` vertical bars, `SalaryPartition` SVG donut) replaces a chart library bundle.

## Getting started

### Prerequisites

- Node 20+

### Install & run

```bash
npm install
cp .env.example .env          # Windows: copy .env.example .env
npm run dev                   # open http://localhost:5173
```

### Available scripts

| Script            | Description                   |
| ----------------- | ----------------------------- |
| `npm run dev`     | Start dev server              |
| `npm run build`   | Type-check + production build |
| `npm run lint`    | ESLint                        |
| `npm run preview` | Preview the production build  |

### Environment variables

| Variable       | Description                            | Default                                                           |
| -------------- | -------------------------------------- | ----------------------------------------------------------------- |
| `VITE_API_URL` | Backend base URL (including `/api/v1`) | `https://paysplit-be-dev-14573850302.europe-west1.run.app/api/v1` |

## Project structure

```
src/
├── api/
│   ├── client.ts           # Axios instance with interceptors
│   ├── endpoints/          # Plain axios functions (auth, dashboard, transactions, destinations, split-rules, kyc, admin)
│   └── hooks/              # TanStack Query wrappers per feature
├── components/
│   ├── ui/                 # shadcn/Base UI primitives (button, input, dialog, table, tabs, etc.)
│   ├── layout/             # AppShell, AdminShell
│   ├── shared/             # Reusable app components (PageHeader, FormField, Modal, Pagination, Skeleton, etc.)
│   ├── dashboard/          # Dashboard-specific (StatCard, DashboardSection, CashFlowChart, etc.)
│   └── transactions/       # TransactionRow, TransactionFilterBar
├── features/
│   ├── auth/               # RegisterFlow, LoginForm, schemas
│   ├── dashboard/          # CashFlowChart, SalaryPartition, RecentActivity, WalletsCard, StatsRow
│   ├── destinations/       # WalletsTab, BeneficiariesTab, WalletFormModal, BeneficiaryFormModal, etc.
│   ├── transactions/       # TransactionDetailsDrawer
│   ├── split-rules/        # RulesTable, RuleFormDialog, RuleDetailDialog, SummaryCard, hooks
│   ├── setup/              # SetupWizard, steps (Income, Wallet, Recipient, Rule), schemas, hooks
│   ├── onboarding/         # KYC steps (Profile, Identity, Liveness), layout, modals
│   ├── profile/            # ProfileCard, PersonalDetailsForm, IncomeForm, etc.
│   ├── admin/              # ManageUsersPage, UserDetailPage, UserTabs, PayInModal, AdminSettingsPage
│   └── admin-auth/         # Admin login schema/hooks
├── pages/
│   ├── app/                # Customer pages (Dashboard, Transactions, Destinations, SplitRules, Setup, Profile, Landing)
│   ├── auth/               # AuthPage (login/register modals)
│   ├── admin/              # AdminLoginPage
│   ├── KycPage.tsx
│   ├── NotFoundPage.tsx
│   └── ErrorPage.tsx
├── routes/
│   ├── index.tsx           # Router with ProtectedRoute, AdminRoute, RequireAdmin
│   ├── ProtectedRoute.tsx
│   ├── AdminRoute.tsx
│   └── RequireAdmin.tsx
├── store/
│   ├── auth.store.ts       # Zustand: token, user, role (persisted)
│   └── ui.store.ts         # Zustand: modal state
├── lib/
│   ├── format.ts           # kobo↔naira, dates, ordinals, greetings
│   ├── pick.ts             # Safe response readers for undocumented API shapes
│   ├── utils.ts            # cn() class merger
│   ├── constants.ts        # Roles
│   ├── errors.ts           # Error message extraction
│   ├── download.ts         # Blob download helper
│   ├── token-storage.ts    # Token helpers
│   ├── api.ts              # Axios factory
│   ├── api-client.ts       # Shared client
│   └── admin-api.ts        # Admin token helpers
├── hooks/
│   ├── useTransactionExport.ts
│   ├── useListPage.ts      # URL-synced search, filter, pagination
│   └── useDebouncedValue.ts
├── index.css               # Tailwind v4 + design tokens
└── main.tsx                # Entry with providers (QueryClient, Router, Theme)
```

## Approach and architecture decisions

- **Pages are thin**; each feature folder owns its components, forms, and schemas.
- **API layer**: plain axios functions in `api/endpoints`, wrapped by TanStack Query hooks in `api/hooks`; components never call axios directly.
- **Money**: the API uses kobo; all amounts are formatted through `lib/format.ts` (`formatNaira` divides by 100).
- **Auth**: customer and admin tokens come from different login endpoints; route guards (`ProtectedRoute`, `AdminRoute`) check role; setup token for signup step 3 is kept in memory only.
- **Filters, tabs, pagination and the open transaction are stored in the URL** so refresh and shared links work (`useListPage` hook).
- **Backend enforces restrictions**; the UI only explains them (disabled states with reasons).
- **Loading skeletons, empty states and retryable error states** on every data section.
- **Accessibility**: labelled inputs, `aria-live` for async results, keyboard-operable tables/tabs/modals, visible focus, status shown as text not just colour, semantic tables.
- **Responsive layouts**; tables scroll horizontally on small screens.

## API notes and known deviations

- **Swagger documents request bodies but NOT response bodies**, so API reads go through defensive readers (`src/lib/pick.ts` and the normalizers in `src/api/endpoints/*`). In development, raw responses are logged to the console as `"[api] ..."` to make verification easy.
- **Signup uses email only** (`POST /auth/signup` accepts only email), so the Figma's "Email or phone number" field is email-only. The verify-code and create-password steps were added because the API requires them.
- **KYC**: the Nigeria endpoint verifies BVN/NIN directly, so there is no BVN OTP screen. The profile step sends only `phoneNumber` in international format (the API derives the country). "Skip step" only moves between steps in the UI and submits nothing.
- **The API has no admin pay-in endpoint** (only `/salary-account/simulate-credit` for the signed-in user). The admin "Pay salary" button calls an assumed `POST /admin/users/:id/pay-in` and shows a clear message if unsupported. **Flag this as needing confirmation.**
- **The API applies percentage rules to the current balance** (PRD says original salary); the UI follows the API.
- **Statements export CSV only** (the API has no PDF endpoint). A single receipt export is generated client-side.
- **Split-rule screens**: implemented (customer `SplitRulesPage`, admin `SplitTab` in user detail).
- **Setup checklist**: implemented (4-step wizard in `SetupWizard`).
- **Admin overview**: placeholder only ("Overview (next)").
- **Admin settings**: implemented (`AdminSettingsPage`).
- **Admin login**: implemented.

## Deployment

### Vercel

1. Import the repository
2. Framework preset: **Vite**
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variable `VITE_API_URL`
6. `vercel.json` handles SPA routing

**Note:** `VITE_` variables are baked in at build time — redeploy after changing them. Ensure CORS on the backend allows the deployed origin.

## Testing the app quickly

1. Open the live URL (or `http://localhost:5173`)
2. Click **Get Started** → enter first name, last name, email → **Confirm**
3. Check email for 6-digit code → enter it → **Verify email**
4. Create password (8+ chars, upper, lower, number, special) → **Confirm**
5. Complete KYC:
   - Profile: select country, enter phone → **Continue**
   - Identity: choose Nigeria (BVN/NIN) or International (upload ID) → **Verify**
   - Liveness: allow camera, follow prompts → **Take shot**
6. Dashboard loads → **Create Wallet** → fill form → **Save**
7. **Add beneficiary** → resolve bank account → **Save**
8. View **Transactions** (empty until salary arrives)
9. Admin: go to `/admin/login` → **Manage Users** → view user detail tabs

## Screenshots
![Landing Page](docs/screenshots/Landing-page.png)
![Dashboard](docs/screenshots/dashboard.png)
![Transactions](docs/screenshots/transactions.png)
![Destinations](docs/screenshots/destinations.png)
![Split Rules](docs/screenshots/split-rules.png)
![KYC](docs/screenshots/kyc.png)
![Admin Users](docs/screenshots/admin-users.png)
![Admin User Detail](docs/screenshots/admin-user-detail.png)

_Images will be added to `docs/screenshots/`._

## Future work

- Admin overview dashboard with real metrics
- Confirm admin pay-in endpoint with backend team
- PDF statement export (if API adds it)
- Push notifications / email preferences UI
- Dark mode polish
- E2E tests
- Automated tests: Vitest and React Testing Library for forms and API readers, Playwright for the signup, KYC and split flow
- Route-level code splitting (the main bundle is ~920 kB minified)
- Generated API types once response schemas are documented
