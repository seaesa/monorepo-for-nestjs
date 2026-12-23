# @repo/client: frontend logic shared by web and mobile

Consumed as TypeScript source by Next.js (`transpilePackages`) and Metro. **Everything here must
run in a browser and in React Native.**

## Layout

```
src/
  http/client.ts           configureClient({ apiUrl, auth, onSessionExpired }), request(route, input)
  http/api-error.ts        ApiError, toApiError
  session/                 token-storage (bearer mode), startSession / restoreSession / endSession
  stores/                  auth-store (useAuthStore: status + user),
                           preferences-store (usePreferencesStore: locale, theme; loadPreferences)
  i18n/i18n.ts             createAppI18n(): i18next + zod error map, follows the locale
  query/query-client.ts    createQueryClient({ onError }): retry rules, silent meta
  hooks/                   useZodForm(schema), useRealtimeConnection, useSocketEvent
  form/set-server-errors.ts setServerErrors(form, error)
  socket/socket.ts         getSocket
  date/date.ts             date-fns: formatDate / formatDateTime / fromNow (locale-aware), datetime-local helpers
  features/<feature>/      <feature>.queries.ts (keys, queryOptions, hooks) or <feature>.api.ts
  index.ts                 the only entry point
```

## Rules

- **Platform-neutral.** No `next/*`, `react-native`, `expo-*`, `window`/`document`, UI components.
  Platform pieces are injected: auth mode and token storage (`configureClient`), preference
  storage (`loadPreferences`), error toast (`createQueryClient({ onError })`).
- **All HTTP through `request(contract.x.y, { params, body, query })`.** Types come from the route.
- **Auth modes:** `{ mode: 'cookie' }` (web, httpOnly cookies, `withCredentials`) or
  `{ mode: 'bearer', tokenStorage }` (mobile). Token refresh is automatic and single-flight;
  when the server refuses it the user is signed out and `onSessionExpired` is called. A server that is
  down or answers 5xx never signs anyone out.
- **Session status** is `unknown → signedIn | signedOut | unreachable`. Wait for `unknown` to resolve
  before redirecting (`restoreSession()` at startup); `unreachable` shows a retry.
- **Query hooks per feature** (copy `features/tasks/tasks.queries.ts`): `xKeys` factory,
  `queryOptions` builders, `useXQuery`, `useVerbXMutation` that writes the returned entity to its
  detail cache and invalidates lists, `useXRealtime()` for socket events.
- `createQueryClient({ onError })` gets the translated text of every failed mutation (web: toast,
  mobile: alert). Failed loads are not reported: the screen shows them with a retry.
- Mutations used by forms set `meta: { silent: true }`; the form shows the error through
  `setServerErrors` (field errors on inputs, the rest on `errors.root.server`, all translated).
- Preferences: `useChangeLocale()` updates the store and, when signed in, the user's server locale
  (so email and push follow it).
- `react`, `@tanstack/react-query`, `react-hook-form`, `zod`, `i18next`, `react-i18next` are peer
  dependencies (one instance per app).
- Tests: only logic with behavior (error mapping, `setServerErrors`, session rules).
