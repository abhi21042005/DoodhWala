# DoodhWala university viva guide

Answers are short enough to speak aloud. URLs assume the development server at `http://localhost:3000`. Source paths are relative to the project root. The app uses no real payment gateway or GPS service.

## Project and architecture

1. **What is DoodhWala?** It manages dairy subscriptions, delivery planning and related customer services. _Source: `README.md` · Demo: `/`._
2. **What problem does it solve?** It gives customers a way to plan milk and lets the dairy organize deliveries and wallet records. _Source: `app/dashboard/page.js` · Demo: `/dashboard`._
3. **What are the project objectives?** A usable dairy workflow plus clear React and Next.js examples for examination. _Source: `README.md` · Demo: `/viva`._
4. **Which technologies are used?** React 19, Next.js App Router, Prisma, PostgreSQL, Zod, `jose` and bcryptjs. _Source: `package.json` · Demo: `/viva`._
5. **Why use Next.js?** It provides routing, server rendering, route handlers and server actions in one React application. _Source: `app/` · Demo: `/viva/nextjs/01-file-based-routing`._
6. **What is the folder structure?** Pages live in `app`, reusable business modules in `features`, shared helpers in `lib`, and schema in `prisma`. _Source: `README.md` · Demo: `/viva`._
7. **What is the difference between UI and business logic?** UI collects or displays data; feature actions validate and perform the operation on the server. _Source: `features/` · Demo: `/dashboard/planner`._
8. **What is the DevLab?** A development-only set of interactive React and Next.js practicals isolated from customer data. _Source: `features/viva/` · Demo: `/viva`._
9. **Does the app use AI for the milk calculator?** No. It uses an editable rule-based estimate. _Source: `lib/milk-calculator.js` · Demo: `/dashboard/milk-calculator`._
10. **Is wallet payment real?** No. Wallet credits in this project are simulated and do not contact a payment provider. _Source: `features/wallet/actions.js` · Demo: `/dashboard/wallet`._

## React fundamentals and hooks

11. **What is a component?** A reusable function that returns part of the user interface. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/01-components`._
12. **What is JSX?** Syntax that lets JavaScript describe a React element tree. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/02-jsx`._
13. **What are props?** Read-only values passed from a parent component to a child. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/03-props`._
14. **What is state?** Data owned by a component that can change and trigger a rerender. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/04-usestate`._
15. **Why use `useState`?** It stores changing values such as the chosen demo milk quantity. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/04-usestate`._
16. **What is `useEffect` for?** Synchronizing a component with outside systems, such as fetching the demo API. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/05-useeffect`._
17. **Why does an effect need cleanup?** Cleanup stops stale work or subscriptions after a component unmounts or dependencies change. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/05-useeffect`._
18. **What is Context?** A way to share a value with descendants without passing it through every component. _Source: `components/ThemeProvider.js` · Demo: `/viva/react/06-usecontext`._
19. **What is `useRef`?** It stores a stable reference, often to a DOM element, without causing a render when it changes. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/07-useref`._
20. **What is `useMemo`?** It caches a calculated value until its dependencies change. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/08-usememo`._
21. **What is `useCallback`?** It caches a function reference, which can help when passing handlers to memoized children. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/09-usecallback`._
22. **What is `useReducer`?** A state pattern that applies named actions through one reducer function. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/10-usereducer`._
23. **What is event handling?** Calling application logic in response to events like a click or form submit. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/11-event-handling`._
24. **What is conditional rendering?** Selecting UI based on a value, such as whether a subscription is paused. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/12-conditional-rendering`._
25. **How are lists rendered?** `map` creates one element per item and a stable key helps React track each item. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/13-list-rendering`._
26. **What is a controlled input?** React state holds its value and updates from the input event. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/14-controlled-forms`._
27. **What is a custom hook?** A function whose name starts with `use` that reuses React logic. _Source: `features/viva/useDemoMilkCost.js` · Demo: `/viva/react/15-custom-hooks`._
28. **What is lifting state up?** Moving shared state to a common parent so sibling components stay synchronized. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/16-lifting-state`._
29. **How is API fetching shown?** The demo requests a development-only route and displays its HTTP response. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/17-api-fetching`._
30. **Where does form validation happen?** The browser gives feedback, and server actions also validate data using Zod. _Source: `lib/schemas.js` · Demo: `/viva/react/18-form-validation`._
31. **What does Suspense do?** It lets a parent show a fallback while a child dependency is loading. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/19-suspense`._
32. **What does an error boundary do?** It catches rendering errors in descendant components and offers a recovery view. _Source: `features/viva/VivaErrorBoundary.js` · Demo: `/viva/react/20-error-boundary`._
33. **What is memoization?** Reusing a previous value or component result when relevant inputs are unchanged. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/09-usecallback`._
34. **What is a React key?** A stable identity for each child in a rendered list. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/13-list-rendering`._
35. **What is the Context API used for here?** Theme preference can be read by nested components. _Source: `components/ThemeProvider.js` · Demo: `/viva/react/06-usecontext`._
36. **What is a client-side event handler?** A function attached to a button or form that runs in the browser. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/11-event-handling`._
37. **Why are form labels important?** They give screen readers and users a clear name for each control. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/18-form-validation`._
38. **Does the simulated recharge change the actual wallet?** No; the practical only displays a local explanatory message. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/react/11-event-handling`._
39. **How does the actual theme preference persist?** The provider stores light, dark or system preference in local storage. _Source: `components/ThemeProvider.js` · Demo: `/`._
40. **How can reduced motion be respected?** The stylesheet uses a reduced-motion media query to disable nonessential animation. _Source: `app/globals.css` · Demo: `/`._

## Next.js and rendering

41. **What is the App Router?** Next.js routing based on files under `app`. _Source: `app/` · Demo: `/viva/nextjs/01-file-based-routing`._
42. **What is file-based routing?** A route URL is formed from a folder and its `page.js` file. _Source: `app/viva/react/04-usestate/page.js` · Demo: `/viva/react/04-usestate`._
43. **What is nested routing?** Child folders add path segments under a parent route. _Source: `app/viva/nextjs/02-nested-routing/details/page.js` · Demo: `/viva/nextjs/02-nested-routing/details`._
44. **What is a dynamic segment?** A bracketed folder such as `[id]` reads a variable segment from the URL. _Source: `app/viva/nextjs/03-dynamic-routing/[id]/page.js` · Demo: `/viva/nextjs/03-dynamic-routing/A2-GIR`._
45. **What is a Server Component?** A component rendered by the server by default in the App Router. _Source: `app/viva/nextjs/04-server-component/page.js` · Demo: `/viva/nextjs/04-server-component`._
46. **Are Server Components automatically SSR?** No. They can be statically generated or rendered on a request depending on route behavior. _Source: `app/viva/nextjs/08-ssg/page.js` · Demo: `/viva/nextjs/08-ssg`._
47. **What is a Client Component?** A component using the `use client` directive for browser state, effects or event handlers. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/nextjs/05-client-component`._
48. **What is SSR?** Creating a page response on the server when a request arrives. _Source: `app/viva/nextjs/06-ssr/page.js` · Demo: `/viva/nextjs/06-ssr`._
49. **What is CSR?** The browser renders or updates interactive content after the initial page loads. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/nextjs/07-csr`._
50. **What is SSG?** Rendering a page during build for reuse as static output. _Source: `app/viva/nextjs/08-ssg/page.js` · Demo: `/viva/nextjs/08-ssg`._
51. **What is ISR?** Serving generated output and refreshing it after a revalidation interval. _Source: `app/viva/nextjs/09-isr/page.js` · Demo: `/viva/nextjs/09-isr`._
52. **How should SSG and ISR be checked?** Run a production build and start, then compare timestamps across requests and the interval. _Source: `package.json` · Demo: `/viva/nextjs/08-ssg`, `/viva/nextjs/09-isr`._
53. **What is a Route Handler?** A file under `app/api` that exports HTTP method functions. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
54. **What are Server Actions?** Server functions invoked by a form or client action, often for mutations. _Source: `features/viva/actions.js` · Demo: `/viva/nextjs/11-server-actions`._
55. **What is a layout?** Shared UI around nested route content that persists across navigation. _Source: `app/layout.js` · Demo: `/viva/nextjs/16-layouts`._
56. **What does `loading.js` do?** It defines a route-segment loading fallback. _Source: `app/viva/nextjs/17-loading/loading.js` · Demo: `/viva/nextjs/17-loading`._
57. **What does `error.js` do?** It creates a route-level error boundary with a reset action. _Source: `app/viva/nextjs/18-error-handling/error.js` · Demo: `/viva/nextjs/18-error-handling`._
58. **What is image optimization?** `next/image` manages image sizing and loading behavior. _Source: `app/viva/nextjs/19-image-optimization/page.js` · Demo: `/viva/nextjs/19-image-optimization`._
59. **What is Metadata API?** Route exports that define title and search metadata. _Source: `app/viva/nextjs/20-metadata/page.js` · Demo: `/viva/nextjs/20-metadata`._
60. **What is the Edge Runtime?** A web-standard runtime with fewer Node.js APIs than the Node runtime. _Source: `app/api/viva/edge/route.js` · Demo: `/viva/nextjs/21-edge-runtime`._
61. **What does Proxy do in Next.js 16?** It can inspect requests and redirect or continue before route rendering. _Source: `proxy.js` · Demo: `/viva/nextjs/15-proxy-middleware`._
62. **How is locale routing shown?** A `[lang]` segment accepts `en`, `hi` or `pa` and renders matching sample text. _Source: `app/viva/nextjs/23-internationalization/[lang]/page.js` · Demo: `/viva/nextjs/23-internationalization/en`._
63. **How does caching work in the ISR route?** The route segment’s `revalidate` value controls when generated output can be refreshed. _Source: `app/viva/nextjs/24-caching/page.js` · Demo: `/viva/nextjs/24-caching`._
64. **How are environment variables demonstrated safely?** The page reads only an optional public demo label and never serializes private values. _Source: `features/viva/ConceptPlayground.js` · Demo: `/viva/nextjs/25-environment-variables`._
65. **Why use a dynamic route for Milk Passport?** A batch identifier selects its associated public batch page. _Source: `app/milk-passport/[batchId]/page.js` · Demo: `/milk-passport/{batchId}`._

## HTTP, data and security

66. **What is REST?** A style of HTTP API that exposes resources through URLs and standard methods. _Source: `app/api/` · Demo: `/viva/api-playground`._
67. **What does GET do?** Reads a resource without asking the server to change it. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
68. **What does POST do?** Creates a new demo record after request validation. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
69. **What does PUT do?** Sends replacement-style data for an identified demo record. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
70. **What does PATCH do?** Sends selected fields to update on a demo record. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
71. **What does DELETE do?** Removes the identified record from the isolated demo table. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
72. **Why validate JSON on the server?** Browser input can be forged, so every mutation must validate trusted input on the server. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
73. **What does HTTP 201 mean?** A request created a resource successfully. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
74. **What does HTTP 400 mean here?** The request body or record identifier did not pass validation. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
75. **What does HTTP 404 mean here?** The record does not exist, or the demo route is disabled in production. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
76. **What is Prisma?** An ORM that maps JavaScript operations to relational database queries. _Source: `lib/prisma.js` · Demo: `/viva/nextjs/22-prisma-crud`._
77. **What is a primary key?** A unique value that identifies a row, such as a model’s `id`. _Source: `prisma/schema.prisma` · Demo: `/viva/nextjs/22-prisma-crud`._
78. **What is a foreign key relationship?** A stored reference linking one model row to another. _Source: `prisma/schema.prisma` · Demo: `/viva/nextjs/22-prisma-crud`._
79. **What is CRUD?** Create, read, update and delete operations. _Source: `app/api/viva/demo/route.js` · Demo: `/viva/api-playground`._
80. **Why isolate Viva records?** A practical must never mutate a real customer, subscription or wallet. _Source: `prisma/schema.prisma` (`VivaDemoRecord`) · Demo: `/viva/api-playground`._
81. **What is a database transaction?** A group of related database changes that succeed or fail together. _Source: `lib/delivery-completion.js` · Demo: `/admin`._
82. **How is duplicate delivery billing prevented?** The completion operation checks and writes a `billedAt` marker transactionally. _Source: `lib/delivery-completion.js` · Demo: `/delivery-partner`._
83. **How are passwords protected?** bcrypt stores a hash instead of the raw password. _Source: `features/auth/actions.js` · Demo: `/register`._
84. **How are sessions protected?** The signed session is stored in an HTTP-only cookie with expiry and same-site policy. _Source: `lib/session.js` · Demo: `/viva/nextjs/13-sessions`._
85. **What is authorization?** Checking whether an authenticated user may perform a particular action or access a resource. _Source: `features/partner/actions.js` · Demo: `/delivery-partner`._
86. **Why check authorization in the server action too?** Client controls can be bypassed; server-side checks protect the operation itself. _Source: `features/partner/actions.js` · Demo: `/viva/nextjs/14-protected-routes`._
87. **How are secrets configured?** Private values belong in ignored environment files; production requires `JWT_SECRET`. _Source: `lib/session.js`, `.env.example` · Demo: `/viva/nextjs/25-environment-variables`._
88. **Does the demo cookie hold authentication data?** No; it stores one harmless preference and is separate from the session cookie. _Source: `app/api/viva/cookie/route.js` · Demo: `/viva/nextjs/12-cookies`._
89. **How are image uploads restricted?** The delivery endpoint checks allowed MIME types, random names and a 5 MB limit. _Source: `app/api/admin/delivery-status/route.js` · Demo: `/admin`._
90. **How is production data stored?** The app uses a persistent PostgreSQL database on Neon, while Vercel serves the Next.js application. _Source: `prisma/schema.prisma`, `docs/deployment-neon.md` · Demo: `/`._

## Dairy workflows, quality and testing

91. **How does the weekly planner work?** It stores the daily quantity plan and uses price helpers to show an estimate. _Source: `features/planner/PlannerForm.js`, `lib/money.js` · Demo: `/dashboard/planner`._
92. **How is milk cost calculated?** Litres are multiplied by the applicable price and rounded for display. _Source: `lib/money.js` · Demo: `/dashboard/milk-calculator`._
93. **How does a pause affect deliveries?** The server checks the pause range before preparing a delivery. _Source: `features/pause/actions.js`, `app/api/admin/process-today/route.js` · Demo: `/dashboard/pause`._
94. **When is the wallet charged?** When a successful delivery outcome is recorded, not during route preparation. _Source: `lib/delivery-completion.js` · Demo: `/admin`._
95. **What happens if balance is insufficient?** The route preparer marks the stop missed and does not dispatch or debit it. _Source: `app/api/admin/process-today/route.js` · Demo: `/admin`._
96. **What is the Milk Passport?** A public page showing operator-recorded batch information, not a certification. _Source: `app/milk-passport/[batchId]/page.js` · Demo: `/milk-passport/{batchId}`._
97. **Does the QR code expose a customer?** No; it points to a public batch identifier only. _Source: `features/passport/BatchManager.js` · Demo: `/admin/milk-passport`._
98. **How do drivers see assigned stops?** The portal queries assignments for the authenticated partner’s user ID. _Source: `app/delivery-partner/page.js` · Demo: `/delivery-partner`._
99. **How is demand forecast calculated?** A transparent seven-day projection applies weekly quantities, pauses and overrides. _Source: `lib/analytics.js` · Demo: `/admin/analytics`._
100. **What is the milk calculator’s limitation?** Its coefficients are editable estimates and are not nutritional advice. _Source: `lib/milk-calculator.js` · Demo: `/dashboard/milk-calculator`._
101. **How are support tickets stored?** A customer action creates a record owned by the current session user. _Source: `features/customer-services/actions.js` · Demo: `/dashboard/support`._
102. **How are bottle returns tracked?** The customer creates a return request and admin updates its status. _Source: `features/customer-services/actions.js` · Demo: `/dashboard/bottles`._
103. **How is serviceability checked?** A PIN is compared to active configured service-area records. _Source: `app/api/serviceability/route.js` · Demo: `/`._
104. **How does the offline fallback behave?** Service worker navigation falls back to a public offline page and avoids caching APIs and private routes. _Source: `public/sw.js` · Demo: `/offline`._
105. **How is the app tested?** Node’s built-in test runner checks pure calculation and date helpers. _Source: `tests/utils.test.mjs` · Demo: `npm test`._

## Common follow-up questions

106. **Why is wallet money stored as Float a limitation?** Binary floating point can represent some decimal values approximately; integer paise or Decimal should be used after a reviewed migration. _Source: `prisma/schema.prisma` · Demo: `/dashboard/wallet`._
107. **Why is there no payment gateway?** No provider account or credentials were supplied, so top-ups are marked as simulated. _Source: `features/wallet/actions.js` · Demo: `/dashboard/wallet`._
108. **Why is there no GPS tracking?** No real location source is connected, so delivery status is recorded without pretending to show live location. _Source: `features/partner/` · Demo: `/delivery-partner`._
109. **Why not show all page translations?** Only shared navigation labels currently have English, Hindi and Punjabi entries. _Source: `lib/i18n.js` · Demo: any page’s language selector._
110. **What does the service worker cache?** Only the offline fallback shell; it deliberately skips dashboard, admin and API requests. _Source: `public/sw.js` · Demo: `/offline`._
111. **How do I run production rendering examples?** Run `npm run build`, then `npm run start`; compare SSR, static and ISR timestamps. _Source: `app/viva/nextjs/06-ssr/page.js`, `08-ssg/page.js`, `09-isr/page.js` · Demo: `/viva/nextjs/06-ssr`._
112. **How are existing records copied to PostgreSQL?** Back up and review the authoritative SQLite source, run the read-only dry run, then use the transactional importer and compare its counts and checksums. _Source: `scripts/migrate-sqlite-to-postgres.cjs`, `docs/deployment-neon.md` · Demo: `/`._
113. **What is the difference between route preparation and delivery completion?** Preparation creates an eligible stop; completion records the actual result and, on success, bills once. _Source: `app/api/admin/process-today/route.js`, `lib/delivery-completion.js` · Demo: `/admin`._
114. **Why use Zod?** It gives explicit server-side shape and range checks before database writes. _Source: `lib/schemas.js` · Demo: `/viva/react/18-form-validation`._
115. **How are errors exposed safely?** Mutations return short user-facing messages while detailed failures are logged server-side. _Source: `app/api/admin/delivery-status/route.js` · Demo: `/admin`._
116. **What does the PWA manifest do?** It describes the app name, icon and standalone display preferences for installation. _Source: `app/manifest.js` · Demo: `/manifest.webmanifest`._
117. **How is keyboard focus handled?** Interactive controls use native buttons, labels and visible focus styles; the PIN example focuses through a ref. _Source: `features/viva/ConceptPlayground.js`, `app/globals.css` · Demo: `/viva/react/07-useref`._
118. **Does the current report claim a Lighthouse score?** No score is claimed until a measurement is run on the target browser and device. _Source: `docs/PROJECT-AUDIT.md` · Demo: `/`._
119. **What is still needed for production deployment?** A persistent DB, external upload storage, production secret, and review of real payment/integration requirements. _Source: `README.md` · Demo: `/`._
120. **What should I show first in the viva?** Start with the user workflow, then explain planner state, server validation, Prisma records and isolated DevLab examples. _Source: `docs/DEMO-GUIDE.md` · Demo: `/viva`._
