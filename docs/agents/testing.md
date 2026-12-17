# Testing

Tests exist to protect **business behavior**. Every test must answer: _which user-visible rule
breaks if this fails?_ If there is no good answer, don't write the test.

## Write a test for

- Business rules and policies: `task-reminder.policy.spec.ts` (when a reminder fires).
- Authorization: the permission table (`ability.spec.ts`) and that another user's task is not
  found (`tasks.service.spec.ts`).
- State transitions and their side effects: completing a task cancels its reminder.
- Security-sensitive flows: token rotation and reuse, session revocation, CSRF on cookie auth.
- Error mapping that the frontend depends on: `all-exceptions.filter.spec.ts`,
  `set-server-errors.spec.ts`.
- Translation completeness: every error code and validation key exists in every locale.
- Date/time and money arithmetic, parsing, anything with edge cases.

## Don't write tests for

- Screens, components, layouts, styles, snapshots (the browser tests cover pages and filters).
- Framework wiring (that a controller calls a service, that a module imports a module).
- Getters, mappers with no logic, constants, generated code.
- Library behavior (zod, react-query, Prisma).

## How

- **Unit** (`*.spec.ts` next to the file in the API and packages, in `__tests__/` beside it in web and mobile; Vitest; import `describe`/`it`/`expect`/`vi` from `vitest`):
  construct the class/function directly with plain `vi.fn()` mocks; no Nest testing module unless DI itself is under test. Prefer extracting
  the rule into a pure function and testing that.
- **E2E** (`apps/api/test/app.e2e-spec.ts`): real Postgres + Redis. Per new route: the happy path
  and its main error code. Use the `signUp(label)` helper; each test creates its own users.
- **Record access** (`apps/api/test/record-access.e2e-spec.ts`): every signed-in contract route with
  an `:id` is called as another user and must answer 403/404. A new kind of id needs a fixture in
  `FIXTURES`, or the suite fails.
- **Browser** (`apps/web/e2e/*.e2e-spec.ts`, Playwright, `pnpm --filter web test:browser` with the
  API and web running): every page loads with no console error, exception or 4xx/5xx
  (`fixtures.ts` fails the test), and each list's filters round-trip between the control, the URL
  and the API request. A new page gets a line in `pages.e2e-spec.ts`; a new list filter gets a
  round-trip test. When two controls show the same state (a quick-view tab and the date filter it
  sets), test both directions: picking one shows its value in the other, and editing the other
  moves the first. Find elements by role and by the `@repo/i18n` text, not by CSS.
- **Data shape**: `apps/api/src/enum-parity.spec.ts` fails when a Prisma enum and its contract list
  (`TaskStatus` ↔ `taskStatuses`) differ.
- Name tests as behavior, in the domain's words:
  `it('does not remind about a task that is already done')`, not `it('returns null')`.
- One behavior per test; arrange with the minimum data; assert on outcomes, not on calls,
  unless the call _is_ the outcome (a job was cancelled).
- Time: pass `now` into the rule instead of mocking the clock.
