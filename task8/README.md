# Task Tracker — Redux Toolkit refactor (Homework 8)

React + React Router + **Redux Toolkit** + Firebase Auth + installable offline-capable PWA.
Everything from the previous homeworks still works: authentication and protected routes, routing, CRUD, search (now **debounced**),
filters, sorting and pagination in the URL, dashboard, Service Worker caching, offline page, update prompt, mobile layout.

## Run
```bash
npm install
cp .env.example .env.local     # Windows: copy .env.example .env.local  -> fill in the Firebase keys
npm run dev                    # development (no Service Worker)
npm run build && npm run preview   # production build with the Service Worker / PWA
```

## Architecture
```
src/
  store/index.js              configureStore + the 6 reducers
  features/                   Redux logic, one folder per feature
    tasks/         tasksSlice, tasksThunks, tasksSelectors, listKey, derived
    taskDetails/   taskDetailsSlice, taskDetailsThunks, taskDetailsSelectors
    taskActions/   taskActionsSlice, taskActionsThunks, taskActionsSelectors
    dashboard/     dashboardSlice, dashboardThunks, dashboardSelectors, dashboardStats
    connection/    connectionSlice, connectionThunks, connectionSelectors, connectionMonitor
    pwa/           pwaSlice
  services/        service.js (API + localStorage), authService.js, connectivity.js, pwa.js  — no Redux, no UI
  hooks/           useTaskList, useTaskDetails, useDashboard, useDebouncedValue, useOnlineStatus, useInstallPrompt
  context/AuthContext.jsx     Firebase authentication (stays in a Context)
  components/, pages/, layouts/   UI only
```
`<Provider store={store}>` wraps the app in `main.jsx`. Components talk to Redux only through `useSelector` / `useDispatch`
(directly or through the custom hooks); API calls live in `services/`; temporary UI state (form errors, the mobile menu, the search box text,
"dismiss update toast") stays local; authentication stays in `AuthContext`.

## Slices (6)
| Slice | State | Purpose |
|---|---|---|
| `tasks` | `entities` / `ids` (entity adapter) + `lists[queryKey] = { ids, total, page, totalPages, assignees, fromCache, fetchedAt, status, error, requestId }` | Every task is stored **once** (normalized). Each page / filter / sort combination is a separate cached list that only holds ids. |
| `taskDetails` | `byId[id] = { status, error, fetchedAt, fromCache, requestId }` | Loading state of each details request. The task data itself is read from `tasks.entities`. |
| `taskActions` | `{ pending: { type, id } \| null, error }` | The running mutation (complete / save / remove / reset) and its error. |
| `dashboard` | `{ ids, fetchedAt, fromCache, status, error, requestId }` | Which tasks the dashboard uses + request state. The statistics are selectors, not state. |
| `connection` | `{ online, checking, lastCheckedAt }` | Online / offline indicator, banner and `/offline` page. Kept up to date by `connectionMonitor` (browser events + a real probe request). |
| `pwa` | `{ updateAvailable, canInstall }` | "New version available" toast and the install button (set from Service Worker events). |

Every slice handles **`pending` / `fulfilled` / `rejected`** of its thunks in `extraReducers` (cross-feature reactions too, e.g. `tasks` and `dashboard`
react to the mutation thunks).

## Async thunks (`createAsyncThunk`)
| Thunk | Kind | What it does |
|---|---|---|
| `fetchTasks({ query, force? })` | list fetching | Loads one page of the filtered / sorted list. |
| `fetchTaskById({ id, force? })` | details fetching | Loads the details of one task. |
| `completeTask(id)` | business operation | "Mark complete": sets the status to `done`. |
| `saveTask({ id, values })` | mutation | Creates (`id = null`) or edits a task. |
| `removeTask(id)` | mutation | Removes a task. |
| `resetData()` | mutation | Resets the demo data. |
| `fetchAllTasks({ force? })` | list fetching | The whole dataset for the dashboard. |
| `checkConnection()` | utility | Real connectivity check (request to the server). |

Errors are returned with `rejectWithValue` as plain objects `{ message, status, offline }` (serializable).

## Selectors
| Selector | Kind | Returns |
|---|---|---|
| `selectTaskEntities`, `selectTaskById`, `selectAllTasks` | adapter selectors | tasks from the store |
| `selectListEntry(state, key)` | plain | status / error / ids of one list query |
| `selectListView(state, key)` | **memoized** (`createSelector`) | the rows of a list = ids joined with entities |
| `selectTaskDetails(state, id)` | **memoized** | one task + calculated fields (age, days until due, overdue) — calculated, **not stored** |
| `selectDashboardTasks`, `selectDashboardAssignees` | **memoized** | dashboard tasks and assignee options |
| `selectDashboardStats(state, assignee)` | **memoized** | all dashboard statistics for the chosen assignee |
| `selectActionPending`, `selectActionError`, `selectIsOnline` | plain | mutation state, connectivity |

## Caching, retries, stale requests, refreshing
- **No unnecessary requests:** each thunk has a `condition`. A list / details / dashboard request is skipped when the same data was loaded less than 30 s ago or the same request is already running. Visiting a page again, or the same page from two components, does not hit the API.
- **Stale requests cannot overwrite newer data:** results are stored **per query key / per id**, so a late answer for page 1 can never replace what the user sees for page 2. Inside one key every request has a `requestId`; the reducers ignore `fulfilled` / `rejected` actions whose `requestId` is not the latest (e.g. after *Reload* or after a mutation). Quickly switching between tasks never shows the details of another task.
- **Loading / error / empty states:** `status` (`idle | loading | succeeded | failed`) per entry; error with **Try again** (a forced re-dispatch); empty results with **Clear filters**; previous rows stay visible (dimmed, "updating…") while the next page loads.
- **Refresh after mutations:** `saveTask`, `completeTask`, `removeTask` update the entity directly (the details page is up to date at once), mark every cached list and the dashboard as stale (`fetchedAt = 0`) so they are requested again, and `removeTask` also removes the id from lists. `resetData` clears everything.
- **Conflicting actions:** the mutation thunks share a `condition` (only one mutation at a time). The task id is a thunk **argument**, captured at dispatch time, so the answer always updates the right task (no stale closure).
- **Offline:** when the Service Worker answers from its cache, the response is flagged (`fromCache`), the page shows *"You are viewing saved (cached) data"*, and when the connection returns the data is refetched automatically. If the data was never saved, the page redirects to `/offline`.

## URL parameters, debounce, filters, sorting, pagination
`q`, `status`, `priority`, `assignee`, `sort`, `order`, `page` live in the URL (`useSearchParams`). The search box is **debounced (400 ms)**: typing changes the text immediately, the URL (and the request) follows after the pause; Back / Forward and *Clear filters* update the box again.

## Authentication (Firebase) — unchanged
Email/Password + Google through `AuthContext` (`onAuthStateChanged`, persistent session), `/login`, `/signup`, protected `/profile`, NavBar by auth state. Setup: create a Firebase project, enable Email/Password and Google, put the web-app keys into `.env.local` (see `.env.example`), add your deployed domain to **Authentication → Settings → Authorized domains**, and add the same `VITE_FIREBASE_*` variables in Vercel.

## PWA — unchanged
Manifest + icons, hand-written Service Worker (`sw-src/sw.template.js`, generated into `dist/sw.js` at build time with a versioned precache), cache-first for static assets, network-first for the public API (`/api/tasks.json`, `/api/tasks/:id.json`) with entry limits, update toast with an **Update** button, `/offline` page + `offline.html`, online/offline indicator, Install button. Auth requests (Firebase) are never intercepted or cached.

## Deploy (Vercel)
New Vercel project from this repository with **Root Directory** = this folder, add the six `VITE_FIREBASE_*` variables, deploy, then add the domain in Firebase Authorized domains. `vercel.json` rewrites all routes to `index.html` and serves `sw.js` with `no-cache`.
