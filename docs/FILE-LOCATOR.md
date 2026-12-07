# DoodhWala practical file locator

Use this table to jump from a teacher’s question to the implementation. `Source` is relative to the project root. DevLab pages and CRUD are hidden in production except the three curated rendering examples (SSR, SSG and ISR).

| Teacher question / concept | Exact source | Function / component | Browser demonstration | What to explain |
|---|---|---|---|---|
| Where is the home page? | `app/page.js` | default page component | `/` | Public landing page and serviceability entry point. |
| Where is login? | `app/login/page.js` | login page | `/login` | Login form UI. |
| Where is registration? | `app/register/page.js` | register page | `/register` | Customer registration UI. |
| Where is password hashing? | `features/auth/actions.js` | `registerAction` | `/register` | Password is hashed with bcrypt before storage. |
| Where is login verification? | `features/auth/actions.js` | `loginAction` | `/login` | Credentials are validated and checked against the password hash. |
| Where are sessions created and read? | `lib/session.js` | `createSession`, `getSession`, `destroySession` | `/viva/nextjs/13-sessions` | Signed JWT is stored in an HTTP-only cookie; token is not shown. |
| Where are routes protected? | `proxy.js` | `proxy` | `/viva/nextjs/15-proxy-middleware` | Next.js 16 Proxy checks roles and redirects requests. Server actions also check authorization. |
| Where are roles defined? | `prisma/schema.prisma`; `proxy.js` | `User.role`; `proxy` | `/viva/nextjs/14-protected-routes` | Customer, admin and delivery partner routes have separate access rules. |
| Where is the database client? | `lib/prisma.js` | Prisma singleton | `/viva/nextjs/22-prisma-crud` | One Prisma client instance is reused in development. |
| Where are database models? | `prisma/schema.prisma` | model declarations | `/viva/nextjs/22-prisma-crud` | Primary keys, relations and indexes live in one schema. |
| Where is the API input validation? | `lib/schemas.js` | Zod schemas | `/viva/react/18-form-validation` | Server-side Zod schemas validate customer and domain inputs. |
| Where is the App Router route file? | `app/viva/react/04-usestate/page.js` | route page | `/viva/react/04-usestate` | Folder and `page.js` determine the URL. |
| Where is dynamic routing? | `app/viva/nextjs/03-dynamic-routing/[id]/page.js` | async page with `params` | `/viva/nextjs/03-dynamic-routing/A2-GIR` | A bracket folder provides the URL parameter. |
| Where is a nested route? | `app/viva/nextjs/02-nested-routing/details/page.js` | nested page | `/viva/nextjs/02-nested-routing/details` | Nested folders create child paths. |
| Where is a Server Component? | `app/viva/nextjs/04-server-component/page.js` | `ServerComponentPage` | `/viva/nextjs/04-server-component` | Pages are server components unless marked `use client`. |
| Where is a Client Component? | `features/viva/ConceptPlayground.js` | `ConceptPlayground` | `/viva/nextjs/05-client-component` | Browser state and event handlers run behind a client boundary. |
| Where is request-time rendering? | `app/viva/nextjs/06-ssr/page.js` | `SsrPracticalPage` | `/viva/nextjs/06-ssr` | `force-dynamic` creates the timestamp at request time. |
| Where is static generation? | `app/viva/nextjs/08-ssg/page.js` | `SsgPracticalPage` | `/viva/nextjs/08-ssg` | `force-static` produces the page at build time. |
| Where is ISR? | `app/viva/nextjs/09-isr/page.js` | `IsrPracticalPage` | `/viva/nextjs/09-isr` | `revalidate = 30` allows periodic regeneration. |
| Where is the API playground? | `app/api/viva/demo/route.js` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | `/viva/api-playground` | All writes are limited to the isolated `VivaDemoRecord` model and disabled in production. |
| Where are cookies demonstrated? | `app/api/viva/cookie/route.js` | `GET`, `POST`, `DELETE` | `/viva/nextjs/12-cookies` | Only a harmless HTTP-only preference cookie is changed. |
| Where are Server Actions demonstrated? | `features/viva/actions.js` | `saveVivaNote` | `/viva/nextjs/11-server-actions` | Form data is validated on the server before inserting a demo record. |
| Where is the React context? | `components/ThemeProvider.js` | `ThemeProvider`, `useTheme` | `/viva/react/06-usecontext` | Shared theme preference is exposed through Context. |
| Where is `useState`? | `features/viva/ConceptPlayground.js` | `ConceptPlayground` | `/viva/react/04-usestate` | Quantity is state; changes rerender the UI. |
| Where is `useEffect`? | `features/viva/ConceptPlayground.js` | API loading effect | `/viva/react/05-useeffect` | The effect requests demo records and prevents updates after unmount. |
| Where is `useRef`? | `features/viva/ConceptPlayground.js` | `pinInput` | `/viva/react/07-useref` | A ref focuses the PIN input without storing it as UI state. |
| Where is `useMemo`? | `features/viva/ConceptPlayground.js`; `features/viva/useDemoMilkCost.js` | memoized estimate; `useDemoMilkCost` | `/viva/react/08-usememo`, `/viva/react/15-custom-hooks` | Derived costs are calculated from their dependencies. |
| Where is `useCallback`? | `features/viva/ConceptPlayground.js` | `addHalfLitre` | `/viva/react/09-usecallback` | Stable callback is passed to a memoized child. |
| Where is `useReducer`? | `features/viva/ConceptPlayground.js` | `stateReducer` | `/viva/react/10-usereducer` | Named actions update related quantity and status state. |
| Where is the real quantity planner? | `features/planner/PlannerForm.js` | planner component | `/dashboard/planner` | Customer state is saved through the planner feature and server validation. |
| Where is the milk requirement formula? | `lib/milk-calculator.js` | `calculateMilkRequirement`, `estimateMilkCost` | `/dashboard/milk-calculator` | The displayed estimate uses documented rule inputs, not AI. |
| Where is pause/resume logic? | `features/pause/actions.js` | `createPauseAction`, `resumeEarlyAction`, `cancelPauseAction` | `/dashboard/pause` | Server actions validate the date range and ownership. |
| Where is the delivery cutoff? | `lib/dates.js` | `canEditDay`, `getTimeUntilCutoff` | `/dashboard/calendar` | Date edits are checked against the app’s previous-day cutoff rule. |
| Where is wallet top-up? | `features/wallet/actions.js` | `topupAction` | `/dashboard/wallet` | This is a simulated credit, not a payment gateway transaction. |
| Where is delivery debit idempotency? | `lib/delivery-completion.js` | `completeDelivery` | `/admin` | A database transaction and `billedAt` guard prevent a second debit. |
| Where is admin route preparation? | `app/api/admin/process-today/route.js` | `POST` | `/admin` | It prepares records and checks balance; it does not debit yet. |
| Where does an admin record delivery proof? | `app/api/admin/delivery-status/route.js` | `POST` | `/admin` | Role, image MIME type, size and outcome are validated. |
| Where is the partner portal? | `app/delivery-partner/page.js`; `features/partner/actions.js` | partner page; `completeAssignedDeliveryAction` | `/delivery-partner` | The driver may only update an assignment linked to their session ID. |
| Where are milk batches? | `features/passport/actions.js`; `app/milk-passport/[batchId]/page.js` | `createMilkBatchAction`; passport page | `/admin/milk-passport`, `/milk-passport/{batchId}` | Public pages show batch details and never customer identity. |
| Where is customer support? | `features/customer-services/actions.js` | `createSupportTicketAction` | `/dashboard/support` | Tickets are owned by the signed-in customer. |
| Where are bottle returns? | `features/customer-services/actions.js` | `createBottleReturnAction` | `/dashboard/bottles` | Return requests and admin status updates use database rows. |
| Where are notifications? | `features/customer-services/actions.js` | `markNotificationsReadAction` | `/dashboard/notifications` | Notifications persist per user. |
| Where is serviceability? | `app/api/serviceability/route.js`; `components/ServiceabilityChecker.js` | `GET`; checker component | `/` | PIN lookup checks configured service areas. |
| Where is admin analytics? | `app/admin/analytics/page.js`; `lib/analytics.js` | analytics page; `buildSevenDayForecast` | `/admin/analytics` | Dashboard totals use current database records and transparent forecasting. |
| Where are the three languages? | `lib/i18n.js`; `components/Navbar.js` | `labels`; language select | Any public page | English, Hindi and Punjabi apply to the shared navigation labels; not every page is translated. |
| Where is the theme toggle? | `components/ThemeToggle.js`; `components/ThemeProvider.js` | `ThemeToggle`; `setTheme` | Any page | Light, dark and system preference are persisted in local storage. |
| Where is the PWA manifest? | `app/manifest.js` | `manifest` | `/manifest.webmanifest` | It describes the installable app shell. |
| Where is offline behavior? | `public/sw.js`; `app/offline/page.js` | service worker | `/offline` | Offline navigation falls back to a public page; private/API data is not cached. |
| Where are app metadata and SEO routes? | `app/layout.js`; `app/sitemap.js`; `app/robots.js` | `metadata`; sitemap; robots | `/sitemap.xml`, `/robots.txt` | Root metadata and discovery files are generated by Next.js. |
| Where are reusable theme colors? | `app/globals.css` | CSS variables and theme selectors | Any page | CSS variables switch between Morning Pasture and Midnight Farm. |
| Where are app tests? | `tests/utils.test.mjs` | Node test cases | `npm test` | Pure date, money, calculator and forecast functions are covered. |

## Concepts not fully implemented

- Full-page English, Hindi and Punjabi translation is not complete; shared navigation/common labels are translated.
- GPS tracking, real payment processing, email/SMS, production-grade rate limiting, and certified batch lab results are not implemented.
- Monthly statements use the browser print dialog to save as PDF; no dedicated PDF renderer is installed.
- Batch QR images currently use QRServer. QR URLs contain a public batch route only.
- Money is stored in PostgreSQL `Float`, not integer paise/Decimal.
