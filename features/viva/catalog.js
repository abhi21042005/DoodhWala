export const reactConcepts = [
  ['01-components', 'Components', 'Small reusable UI functions that return markup.', 'The milk product cards can be reused on plans and dashboards.'],
  ['02-jsx', 'JSX', 'A JavaScript syntax for describing the UI tree.', 'A milk name, price and features are rendered together as JSX.'],
  ['03-props', 'Props', 'Read-only values passed from a parent to a child.', 'A parent passes the milk name, price and description to a product card.'],
  ['04-usestate', 'useState', 'State stores a value that can change while a component is open.', 'Change daily milk quantity and watch the cost update.'],
  ['05-useeffect', 'useEffect', 'Runs a side effect after React commits a render.', 'Fetch a safe list of demonstration milk products.'],
  ['06-usecontext', 'useContext', 'Reads shared values from the nearest Context provider.', 'Share a theme preference without passing it through every component.'],
  ['07-useref', 'useRef', 'Keeps a mutable value or DOM reference between renders.', 'Focus the PIN code input when the demo button is pressed.'],
  ['08-usememo', 'useMemo', 'Caches a derived value until its dependencies change.', 'Recalculate subscription cost only when quantity or price changes.'],
  ['09-usecallback', 'useCallback', 'Caches a function identity until its dependencies change.', 'Pass a stable quantity handler to a memoized child.'],
  ['10-usereducer', 'useReducer', 'Updates related state through named actions and a reducer.', 'Manage quantity, pause and resume with clear actions.'],
  ['11-event-handling', 'Event handling', 'Responds to user actions such as clicks and form submissions.', 'Increase milk quantity or try a clearly simulated wallet action.'],
  ['12-conditional-rendering', 'Conditional rendering', 'Chooses what to display based on current state.', 'Switch between active, paused and cancelled subscription states.'],
  ['13-list-rendering', 'List rendering', 'Maps an array to UI elements with stable keys.', 'Render a list of dairy products.'],
  ['14-controlled-forms', 'Controlled forms', 'React state is the source of truth for form values.', 'Enter a milk quantity and variety in a subscription form.'],
  ['15-custom-hooks', 'Custom hooks', 'A reusable function that shares stateful React logic.', 'Use one hook to calculate a product’s daily milk cost.'],
  ['16-lifting-state', 'Lifting state up', 'Moves shared state to the closest common parent.', 'Synchronize the quantity picker and cost summary.'],
  ['17-api-fetching', 'API fetching', 'Loads data from an HTTP endpoint and handles its result.', 'Call the isolated DevLab demo API and show its response.'],
  ['18-form-validation', 'Form validation', 'Checks user input before accepting or sending it.', 'Require valid contact details and a safe milk quantity.'],
  ['19-suspense', 'Suspense', 'Shows a fallback while a child waits for a lazy dependency.', 'Load an isolated milk preview behind a loading fallback.'],
  ['20-error-boundary', 'Error boundary', 'Catches rendering errors in descendant components.', 'Trigger and recover from a contained demonstration error.'],
].map(([slug, title, definition, useCase]) => ({ slug, title, definition, useCase, group: 'React.js', path: `/viva/react/${slug}` }));

export const nextConcepts = [
  ['01-file-based-routing', 'File-based routing', 'Folders and page files define App Router URLs.', 'This page is created by its folder path.'],
  ['02-nested-routing', 'Nested routing', 'Nested folders build related URL segments and layouts.', 'Open the child page inside this practical route.'],
  ['03-dynamic-routing', 'Dynamic routing', 'A bracketed segment reads a value from the URL.', 'Try another product ID in the URL.'],
  ['04-server-component', 'Server Components', 'App Router pages render on the server by default.', 'This page reads its render time on the server.'],
  ['05-client-component', 'Client Components', 'The use client boundary enables browser interactivity.', 'Use a local counter and see the client boundary.'],
  ['06-ssr', 'Server-side rendering', 'Request-time rendering creates HTML on the server for each request.', 'A request-specific timestamp is generated here.'],
  ['07-csr', 'Client-side rendering', 'The browser fetches or computes interactive content after loading.', 'Load the demo API from the browser.'],
  ['08-ssg', 'Static generation', 'A route can be rendered during build when its data is known.', 'This route has a finite static parameter list.'],
  ['09-isr', 'Incremental static regeneration', 'A static page can be refreshed after a revalidation interval.', 'This example revalidates its generated page periodically.'],
  ['10-api-routes', 'Route Handlers', 'Route Handlers implement HTTP methods inside app/api.', 'Run safe GET, POST, PUT, PATCH and DELETE demo requests.'],
  ['11-server-actions', 'Server Actions', 'A Server Action runs submitted form logic on the server.', 'Submit a sanitized note to the isolated demo table.'],
  ['12-cookies', 'Cookies', 'Cookies store small browser values sent with requests.', 'Set, read and clear a harmless demo preference.'],
  ['13-sessions', 'Sessions', 'A signed, expiring cookie represents an authenticated session.', 'Show only the current signed-in role, never its token.'],
  ['14-protected-routes', 'Protected routes', 'Server-side authorization blocks pages and operations for the wrong role.', 'Compare the signed-in role with the production dashboard guard.'],
  ['15-proxy-middleware', 'Proxy', 'Next.js Proxy can inspect a request and redirect before a page runs.', 'Review the installed Next.js 16 route guard.'],
  ['16-layouts', 'Layouts', 'Layouts share persistent UI around nested routes.', 'The application shell and dashboard share layouts.'],
  ['17-loading', 'Loading UI', 'A loading file or Suspense fallback appears during async work.', 'Open the loading route and try its delayed panel.'],
  ['18-error-handling', 'Error handling', 'Error boundaries present a recovery UI after rendering fails.', 'Trigger a contained error and reset the example.'],
  ['19-image-optimization', 'Image optimization', 'next/image adds responsive sizing and loading behavior.', 'Inspect the local milk illustration rendered by Image.'],
  ['20-metadata', 'Metadata', 'The Metadata API supplies page titles and search information.', 'This page defines route-specific metadata.'],
  ['21-edge-runtime', 'Edge Runtime', 'Edge handlers run on a web-standard runtime with limited Node APIs.', 'Call a dependency-free demonstration edge endpoint.'],
  ['22-prisma-crud', 'Prisma CRUD', 'Prisma maps database queries to typed model operations.', 'Create, list, edit and delete isolated VivaDemoRecord entries.'],
  ['23-internationalization', 'Internationalization', 'A dynamic locale segment selects translated content.', 'Try the en, hi and pa URL segments.'],
  ['24-caching', 'Caching', 'Revalidation settings control how generated data is reused.', 'This route demonstrates a short, explicit revalidation interval.'],
  ['25-environment-variables', 'Environment variables', 'Server environment values configure an application without hardcoding secrets.', 'Show only a safe public label, never private environment values.'],
].map(([slug, title, definition, useCase]) => ({ slug, title, definition, useCase, group: 'Next.js', path: slug === '23-internationalization' ? `/viva/nextjs/${slug}/en` : `/viva/nextjs/${slug}` }));

export const allConcepts = [...reactConcepts, ...nextConcepts];

export function findConcept(slug, group) {
  return [...reactConcepts, ...nextConcepts].find((concept) => concept.slug === slug && (!group || concept.group === group));
}
