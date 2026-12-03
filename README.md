# DoodhWala — Cow Milk Subscription & Delivery System

DoodhWala is a university project for managing cow-milk subscriptions, customer delivery preferences, daily dispatch and related dairy products. It uses Next.js App Router, React, Prisma and a local SQLite database. The project includes a separate development-only React and Next.js practical playground.

Live production site: [https://doodhwala-eight.vercel.app](https://doodhwala-eight.vercel.app)

GitHub repository: [abhi21042005/DoodhWala](https://github.com/abhi21042005/DoodhWala)

## Features in this checkout

- Customer login and registration with bcrypt password hashes and signed HTTP-only sessions.
- Daily quantity plans, date overrides, pauses, skips, delivery calendar and wallet ledger.
- Dispatch preparation, partner assignment and a delivery-partner portal. Wallet debit happens once, only when a delivery is recorded as successfully delivered.
- Water bookings and separately managed ghee/paneer catalog orders.
- Public `/products` catalog for milk, ghee, paneer and drinking water. Prices and pack sizes appear only when published by the dairy in the admin catalog.
- Milk batch records and public batch pages, serviceability lookup, support tickets, bottle returns and in-app notifications.
- Admin analytics and seven-day demand estimates based on recorded plans, pauses and overrides.
- Monthly delivery statements with browser Print / Save as PDF. They are statements, not tax invoices.
- Persistent “Morning Pasture” light / “Midnight Farm” dark themes, English/Hindi/Punjabi navigation labels, and a minimal installable/offline fallback shell.
- Development-only `/viva` playground with 20 React topics, 25 Next.js topics and a Prisma CRUD API that only touches `VivaDemoRecord`.

The quantity calculator is a transparent rule-based estimate, not medical advice. Wallet top-ups are simulated; there is no payment gateway. The Milk Passport QR image currently uses QRServer and requires network access to render. Batch pages show demonstration status where applicable; they do not verify a certification or laboratory result.

## Technology and structure

- Next.js 16 App Router, React 19, JavaScript
- Route Handlers, Server Components, Client Components and Server Actions
- Prisma 6 with SQLite for local development
- Zod validation, `jose` session signing, `bcryptjs` password hashing
- TanStack Query, Zustand and CSS variables

```text
app/                 Public, dashboard, admin, partner, viva and API routes
components/          Shared navigation, UI, theme and PWA components
features/            Auth, planner, wallet, delivery, analytics and domain modules
lib/                 Prisma, sessions, dates, money, validation and calculations
prisma/              SQLite schema and seed script
tests/               Node built-in tests for pure calculation functions
docs/                Project audit and examination guides
```

Feature code stays in `features/`; App Router files connect it to pages and HTTP endpoints. DevLab code is under `features/viva/` and `app/viva/`.

## Run locally

Use Node.js compatible with Next.js 16, then from the project root:

```bash
npm install
Copy-Item .env.example .env.local
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and [http://localhost:3000/viva](http://localhost:3000/viva). The existing SQLite file is `prisma/dev.db`; back it up before changing the schema. `db push` applies the additive schema changes while keeping existing records. Do not run the seed command against a database whose contents you need to preserve: `npx prisma db seed` is intended for a fresh local demo database.

Set a private, long random `JWT_SECRET` in `.env.local`; production mode refuses to sign sessions without it. Never commit `.env` or `.env.local`. `NEXT_PUBLIC_APP_NAME` is optional and safe to expose. SQLite is configured by `DATABASE_URL` in `.env.example`.

## Useful commands

```bash
npm run dev             # development server
npm run lint            # ESLint
npm test                 # pure utility tests
npm run build            # production build
npm run start            # serve a successful production build
npx prisma validate      # validate the Prisma schema
npx prisma generate      # regenerate Prisma Client
npx prisma db push       # sync additive local schema changes
```

There is no TypeScript project, browser automation framework, or production payment integration in this checkout. Build and test results are recorded in `docs/PROJECT-AUDIT.md` after verification.

## Main routes

- `/`, `/plans`, `/products`, `/how-it-works` — public site
- `/login`, `/register` — customer access
- `/dashboard` — customer workspace (planner, calendar, pause, wallet, invoices, calculator, water, products, support, bottles, notifications)
- `/admin` — dispatch and management; additional admin routes include analytics, products, water, partners, batches, support and service areas
- `/delivery-partner` — assigned partner stops
- `/milk-passport/[batchId]` — public batch information; never includes customer data
- `/viva` — development-only teaching index

## API and database

Route Handlers are under `app/api/`. The major production endpoints are `/api/auth/me`, `/api/plan`, `/api/pauses`, `/api/pauses/[id]`, `/api/deliveries`, `/api/wallet`, `/api/admin/today-list`, `/api/admin/process-today`, `/api/admin/delivery-status`, and `/api/serviceability`. Development-only practical endpoints are `/api/viva/demo` and `/api/viva/cookie`; `/api/viva/edge` is a dependency-free runtime example. See [API documentation](docs/API-DOCUMENTATION.md) and [database notes](docs/DATABASE-SCHEMA.md).

Delivery completion uses a database transaction and a `billedAt` idempotency marker. Wallet balances and rupee amounts use the existing SQLite `Float` fields; changing to integer paise or Decimal requires a separately reviewed data migration and is a known precision limitation. The demo CRUD table is separate from customer, subscription, and wallet tables.

## Testing and practicals

`npm test` exercises the pure date, money, calculator and forecast functions. `npm run lint` checks source conventions. The Viva index provides links to every individual concept route. Rendering examples such as SSG and ISR should be inspected using `npm run build` followed by `npm run start`; development mode does not prove production caching behavior.

See:

- [Project audit and verification](docs/PROJECT-AUDIT.md)
- [Exact file locator](docs/FILE-LOCATOR.md)
- [100+ viva questions and answers](docs/VIVA-GUIDE.md)
- [React concepts](docs/REACT-CONCEPTS.md)
- [Next.js concepts](docs/NEXTJS-CONCEPTS.md)
- [Demo setup and sequence](docs/DEMO-GUIDE.md)
- [One-page viva reference](docs/QUICK-VIVA-REFERENCE.md)

## Deployment notes

The live demo is hosted at [https://doodhwala-eight.vercel.app](https://doodhwala-eight.vercel.app). In Vercel, `lib/prisma.js` falls back to a bundled SQLite demo copy in `/tmp` when `DATABASE_URL` is absent or points to `dev.db`; that fallback is temporary, so writes are not guaranteed to persist across instances or deployments. For production use, configure a persistent database, a production `JWT_SECRET`, configured upload storage, and a reviewed Prisma provider migration. Set `NEXT_PUBLIC_APP_URL` to the production domain for sitemap URLs. Wallet top-ups and payment provider selection are simulated; real payment processing, SMS, email and GPS integrations are not configured. The DevLab is intentionally unavailable when `NODE_ENV=production`.

## University project

This repository is maintained as a solo university project for INT252 / INT257. Contributor names and roles are preserved in the existing project history and seed data; no additional contributors are claimed here.
