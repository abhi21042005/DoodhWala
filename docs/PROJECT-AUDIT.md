# Project audit and verification

## Preserved project and existing data

Work was done inside the existing DoodhWala checkout. Existing authentication, weekly quantity plans, pauses, wallet records, delivery calendar, admin dispatch and user data were retained. The SQLite schema changes in this upgrade are additive: new service, traceability and delivery-assignment models/relations plus optional delivery fields. No database table or user record was intentionally deleted. `prisma/dev.db` already contained local project changes before this audit; keep a backup before applying schema changes.

## Existing system and added modules

- Existing stack: Next.js App Router, React, Prisma/SQLite, Zod, `jose`, bcryptjs.
- Existing modules retained: authentication, planner, pause/resume, wallet, calendar, admin product pricing, dispatch, water orders, milk plans, theme refresh.
- Added: separately managed dairy-product orders, theme provider and toggle, milk calculator, invoices/statements, batch passports, partner assignments and portal, analytics/forecast, serviceability, support tickets, bottle returns, persisted notifications, three-language navigation labels, PWA offline fallback, and Viva Lab.
- Added production session secret enforcement: production sign-in requires `JWT_SECRET`; local development keeps a fixed development-only fallback.
- Delivery preparation now creates scheduled stops and checks available balance. Billing occurs only when a delivery is confirmed as delivered, inside an idempotent transaction.

## Security review notes

- Passwords use bcrypt hashes and signed sessions use an HTTP-only cookie.
- Protected server actions/API handlers repeat role and ownership checks; browser routing is not the only control.
- Partner actions scope the assignment to the authenticated driver ID.
- Proof uploads allow JPEG/PNG/WebP, random filenames and a 5 MB limit.
- The Viva CRUD and cookie APIs return 404 in production and only touch isolated demo records.
- Known gaps: no shared persistent rate limiter; simulated wallet top-ups; local file uploads are not suitable for serverless deployment; rupee values use Float; several legacy pages have not received a full independent accessibility/security review.

## External integrations and honest limits

- Recharts and a QR-code package could not be installed because npm registry DNS resolution failed (`ENOTFOUND registry.npmjs.org`). Charts use local SVG; the batch QR image currently comes from QRServer and therefore requires network access.
- Invoice pages provide browser print / Save as PDF rather than a generated PDF file.
- Wallet credit is simulated and must not be described as a real payment.
- Batch status/quality fields are operator-entered records and are not an independent certification.
- The app implements English/Hindi/Punjabi labels in the shared navigation; complete translation of every screen is outstanding.
- PWA support caches only an offline fallback page, never private app/API data.

## Verification record

This section is updated after running lint, tests, Prisma validation/client generation/database sync, production build, and local HTTP smoke checks. Development server startup is also checked before delivery. Results and any environment-specific failures are stated explicitly; no Lighthouse score is claimed unless measured.
