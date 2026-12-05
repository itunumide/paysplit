# Paysplit

A React + TypeScript + Vite frontend for the Paysplit platform — a salary-splitting app. Users configure split rules that distribute incoming salary across wallets/destinations, complete KYC onboarding, and track transactions; admins manage users and settings.

## Setup

Prerequisites: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env
# edit .env and set VITE_API_URL to your backend base URL
```

## Run

```bash
npm run dev      # start dev server (http://localhost:5173)
npm run build    # type-check + production build
npm run lint     # eslint
npm run preview  # preview the production build
```

## Approach

- **Feature-based structure**: code lives under `src/features/<feature>` (auth, dashboard, destinations, profile, setup, split-rules, transactions, wallets, admin, …), each co-locating its components, hooks, schemas, and API calls. Shared UI primitives are in `src/components/ui` (shadcn) and reusable app components in `src/components/shared`.
- **Data layer**: Axios client in `src/api/client.ts` (base URL from `VITE_API_URL`) with TanStack Query hooks per feature for server state; Zustand stores (`src/store`) for client state (auth, UI).
- **Routing**: React Router v7 in `src/routes`, with `ProtectedRoute`/`AdminRoute` guarding app vs admin areas.
- **Forms/validation**: React Hook Form + Zod resolvers.
- **Styling**: Tailwind CSS v4 via the Vite plugin, shadcn components, `next-themes` for theming.
- **Conventions**: `@` alias maps to `src`; path aliases match `components.json`. No comments in source unless needed.
