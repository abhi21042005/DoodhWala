# Next.js concepts used in DoodhWala

The project uses Next.js 16 App Router. Most lesson routes are development-only under `/viva`. Curated production routes for SSR, SSG and ISR contain only safe timestamp examples so their rendering behavior can be tested after build.

| Concept | Actual implementation | Practical / route |
|---|---|---|
| App Router and file routing | `app/` | `/viva/nextjs/01-file-based-routing` |
| Nested route | `app/viva/nextjs/02-nested-routing/details/page.js` | `/viva/nextjs/02-nested-routing/details` |
| Dynamic segment | `app/viva/nextjs/03-dynamic-routing/[id]/page.js` | `/viva/nextjs/03-dynamic-routing/A2-GIR` |
| Server Component | `app/viva/nextjs/04-server-component/page.js` | `/viva/nextjs/04-server-component` |
| Client Component | `features/viva/ConceptPlayground.js` | `/viva/nextjs/05-client-component` |
| Request-time rendering | `app/viva/nextjs/06-ssr/page.js` with `dynamic = 'force-dynamic'` | `/viva/nextjs/06-ssr` |
| Client-side rendering | `features/viva/ConceptPlayground.js` | `/viva/nextjs/07-csr` |
| Static generation | `app/viva/nextjs/08-ssg/page.js` with `dynamic = 'force-static'` | `/viva/nextjs/08-ssg` |
| ISR | `app/viva/nextjs/09-isr/page.js` with `revalidate = 30` | `/viva/nextjs/09-isr` |
| Route Handlers and REST | `app/api/*/route.js` | `/viva/api-playground` |
| Server Actions | `features/viva/actions.js`, `features/viva/ServerActionForm.js` | `/viva/nextjs/11-server-actions` |
| Cookies | `app/api/viva/cookie/route.js` | `/viva/nextjs/12-cookies` |
| Signed sessions | `lib/session.js` | `/viva/nextjs/13-sessions` |
| Protected routes | `proxy.js` and per-action authorization | `/viva/nextjs/14-protected-routes` |
| Next.js 16 Proxy convention | `proxy.js` | `/viva/nextjs/15-proxy-middleware` |
| Shared layouts | `app/layout.js`, `app/dashboard/layout.js`, `app/admin/layout.js` | `/viva/nextjs/16-layouts` |
| Loading UI | `app/viva/nextjs/17-loading/loading.js`, root `app/loading.js` | `/viva/nextjs/17-loading` |
| Error handling | `app/error.js`, `app/viva/nextjs/18-error-handling/error.js` | `/viva/nextjs/18-error-handling` |
| Image component | `app/viva/nextjs/19-image-optimization/page.js` and local SVG | `/viva/nextjs/19-image-optimization` |
| Metadata | `app/layout.js`, route metadata exports, `app/sitemap.js`, `app/robots.js` | `/viva/nextjs/20-metadata` |
| Edge Runtime | `app/api/viva/edge/route.js` | `/viva/nextjs/21-edge-runtime` |
| Prisma CRUD | `app/api/viva/demo/route.js`, `prisma/schema.prisma` | `/viva/nextjs/22-prisma-crud`, `/viva/api-playground` |
| Locale segment | `app/viva/nextjs/23-internationalization/[lang]/page.js` | `/viva/nextjs/23-internationalization/en` |
| Revalidation | `app/viva/nextjs/24-caching/page.js` | `/viva/nextjs/24-caching` |
| Environment values | `.env.example`, safe label in `features/viva/ConceptPlayground.js` | `/viva/nextjs/25-environment-variables` |

## Rendering notes

- Server Components are the default for App Router pages; this does not mean every page renders per request.
- `/viva/nextjs/06-ssr` uses `force-dynamic` and creates a request timestamp.
- `/viva/nextjs/08-ssg` uses `force-static`; the timestamp is produced during build.
- `/viva/nextjs/09-isr` uses a 30-second revalidation period.
- To observe static and revalidated output, run a production build and `npm run start`, then request the pages again after the interval.
- The rest of DevLab, its source views and CRUD controls return not-found in production. The three rendering routes are a curated, non-sensitive exception for verification.
- The Edge example intentionally uses only Web Platform APIs. SQLite/Prisma is not imported in that route.
