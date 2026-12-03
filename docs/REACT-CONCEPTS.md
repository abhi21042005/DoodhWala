# React concepts used in DoodhWala

The main interface uses React 19 through Next.js App Router. The DevLab pages under `/viva/react/...` provide small isolated practicals; their shared live implementation is `features/viva/ConceptPlayground.js` and their route entry files are in `app/viva/react/`.

| Concept | Why it is used | Actual implementation | Practical |
|---|---|---|---|
| Function components | Split the interface into reusable units | `components/`, `features/` | `/viva/react/01-components` |
| JSX | Describe page and component output | `app/page.js`, `features/viva/ConceptPlayground.js` | `/viva/react/02-jsx` |
| Props | Pass product data and child configuration | `features/calendar/DayCell.js`, `features/viva/ConceptPlayground.js` | `/viva/react/03-props` |
| `useState` | Control form values and interactive UI | `features/planner/PlannerForm.js`, `features/viva/ConceptPlayground.js` | `/viva/react/04-usestate` |
| `useEffect` | Synchronize browser state and load safe demo API records | `features/viva/ConceptPlayground.js`, `features/calendar/useCutoffTimer.js` | `/viva/react/05-useeffect` |
| Context API | Share authentication and theme state | `features/auth/AuthContext.js`, `components/ThemeProvider.js` | `/viva/react/06-usecontext` |
| `useRef` | Focus DOM controls and support uncontrolled fields | `features/admin/ProductPriceForm.js` | `/viva/react/07-useref` |
| `useMemo` | Avoid repeating derived cost calculations | `features/planner/PlannerForm.js`, `features/viva/useDemoMilkCost.js` | `/viva/react/08-usememo` |
| `useCallback` and `memo` | Keep child callback identity stable for a small demonstration | `features/viva/ConceptPlayground.js` | `/viva/react/09-usecallback` |
| `useReducer` | Express related demo state changes as named actions | `features/viva/ConceptPlayground.js` | `/viva/react/10-usereducer` |
| Events | Handle buttons and form submission | `features/planner/PlannerForm.js`, `features/viva/ConceptPlayground.js` | `/viva/react/11-event-handling` |
| Conditional rendering | Show status-dependent delivery and subscription UI | `features/calendar/DayCell.js`, `features/viva/ConceptPlayground.js` | `/viva/react/12-conditional-rendering` |
| Lists and keys | Render product, calendar, and record collections | `features/viva/ConceptPlayground.js`, `features/customer-services/CustomerPanels.js` | `/viva/react/13-list-rendering` |
| Controlled forms | Keep values synchronized with React state | `app/login/page.js`, `app/register/page.js`, `features/viva/ConceptPlayground.js` | `/viva/react/14-controlled-forms` |
| Custom hooks | Reuse calculations or browser timing logic | `features/viva/useDemoMilkCost.js`, `features/wallet/useWalletBalance.js`, `features/calendar/useCutoffTimer.js` | `/viva/react/15-custom-hooks` |
| Lifting state | Keep planner days and cost summary synchronized | `features/planner/PlannerForm.js`, `features/planner/WeeklyGrid.js` | `/viva/react/16-lifting-state` |
| Fetching | Request a safe JSON response from a Route Handler | `features/viva/ConceptPlayground.js` | `/viva/react/17-api-fetching` |
| Validation | Check user input in browser and on server | `lib/schemas.js`, feature actions | `/viva/react/18-form-validation` |
| Suspense and lazy modules | Render a fallback while a component module loads | `features/viva/ConceptPlayground.js`, `features/viva/SuspenseMilkPreview.js` | `/viva/react/19-suspense` |
| Error boundaries | Recover from a child rendering exception | `features/viva/VivaErrorBoundary.js` | `/viva/react/20-error-boundary` |
| React Query | Cache/refetch selected API-backed client data | `components/ClientProviders.js`, dashboard planner | `/dashboard/planner` |
| Zustand | Hold transient UI toast state | `stores/uiStore.js` | `/admin` |
| Optimistic updates | Update pause UI while a server request resolves | `features/pause/ActivePausesList.js` | `/dashboard/pause` |

The isolated DevLab simulated wallet control only changes local text; it does not touch `User.walletBalance`. Its API CRUD demonstration uses `VivaDemoRecord` only.
