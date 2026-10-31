# Conventions

## Language

English for every identifier, file name, comment, log line, commit and doc. Only the
`packages/i18n/src/locales/<locale>` dictionaries contain other languages.

## Naming

| Thing                   | Rule                                                                                   | Examples                                                         |
| ----------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Files, folders          | kebab-case; suffix states the role                                                     | `tasks.service.ts`, `task-list.tsx`, `use-current-location.ts`   |
| Feature folders         | the business noun, plural when it is a collection                                      | `tasks`, `auth`, `settings`, `devices`                           |
| Components              | PascalCase noun phrase, feature-prefixed inside a feature                              | `TaskList`, `TaskCreateForm`, `LoginForm`                        |
| Link and redirect paths | from `routes` in `apps/{web,mobile}/src/lib/routes.ts`; API-sent links from `appLinks` | `href={routes.tasks()}`, `appLinks.mobile.task(id)`              |
| Hooks                   | `use` + what it gives or does                                                          | `useCurrentLocation`, `usePushNotifications`, `useTasksRealtime` |
| Query hooks             | `use<Entity>Query`, `use<Verb><Entity>Mutation`                                        | `useTasksQuery`, `useCreateTaskMutation`                         |
| Query key factories     | `<entity>Keys`                                                                         | `taskKeys.list(query)`                                           |
| Functions               | verb + object, says the outcome                                                        | `registerForPush`, `reminderDelay`, `translateError`             |
| Booleans                | `is/has/can/should` or a past participle                                               | `isReminderDue`, `signedIn`, `done`                              |
| Event handlers / props  | `onX` for props, `handleX` only when a name adds meaning                               | `onChange`, `onSubmit`                                           |
| Schemas                 | `<thing>Schema`; types drop the suffix                                                 | `createTaskSchema` → `CreateTaskInput`                           |
| Constants / enums       | `UPPER_SNAKE` values, PascalCase const objects                                         | `ErrorCode.TASK_NOT_FOUND`, `QueueName.REMINDERS`                |
| i18n keys               | camelCase, grouped by concept, never by component                                      | `tasks.fields.dueAt`, `auth.login.submit`                        |
| Realtime events         | `<entity>.<pastTenseVerb>`                                                             | `task.changed`                                                   |
| Error codes             | `<ENTITY>_<PROBLEM>` or `<DOMAIN>_<PROBLEM>`                                           | `TASK_NOT_FOUND`, `AUTH_TOKEN_EXPIRED`                           |

Avoid: `utils2`, `helpers`, `manager`, `data`, `info`, `handleClick` on a list of 5 buttons,
abbreviations (`usr`, `cfg`), and names that describe the type instead of the meaning (`taskObj`).

## Placement: a worked example

> "I need a hook that gives the current GPS position for the task form on mobile."

1. Not API shape, not text, not a token. Not shareable (needs `expo-location`): not `packages/client`.
2. Is it task-specific? No: any feature could attach a location. So not `features/tasks`.
3. It is a device capability → `apps/mobile/src/device/location/use-current-location.ts`,
   exported as `useCurrentLocation()`, returning `{ locate, status }`.
4. The task form owns the UI around it (`features/tasks/components/location-field.tsx`).

Same reasoning for anything else: the most specific home that every user of the code can import
without breaking a boundary. If only one component uses it, keep it in that component's file.

## Exports and files

- Named exports only (except Next.js/Expo route files, which must default-export).
- One main export per file; small private helpers stay in the same file.
- A package exposes its public API from `src/index.ts` only.
- No barrel files inside apps (`index.ts` in `apps/web`, `apps/mobile/src`; `lint:deps`).
- **A hook lives in a `use-*.ts(x)` file** named after it (`useCurrentLocation` →
  `use-current-location.ts`). Exceptions: `*.queries.ts` (react-query hooks of one feature) and
  `*-store.ts` (zustand stores). Homes: `hooks/` (app-wide), `features/<f>/hooks/`, `providers/`,
  `device/<capability>/`. (`repo/hook-file`)
- **`components/` folders hold components only:** `.tsx` files that export PascalCase components.
  No hooks, helpers, constants or types exported from there; move them next to their users in
  `hooks/` or `lib/`. (`repo/components-only`)

## Generated UI primitives

`apps/web/src/components/ui` (shadcn) and `apps/mobile/src/components/ui` (React Native Reusables)
are generated and locked by hash (`ui.lock.json` beside each folder, `pnpm lint:ui`). Never edit
them by hand. Add or update a primitive only with `pnpm --filter <web|mobile> ui:add <name>`,
which formats and re-locks. To change how a primitive looks or behaves, wrap it in a sibling
folder named for the purpose (`components/form/text-field.tsx` wraps `ui/input`).

Where a web component comes from, in this order: a shadcn primitive (`ui:add <name>` →
`components/ui`), then a [ReUI](https://reui.io) component built on it (`ui:add @reui/<name>` →
`components/reui`, locked the same way), then our own composition in `components/design-system`
or the feature. Lists and tables use our data table kit (`apps/web/AGENTS.md`), not ReUI's data
grid.

## Agent MCP servers and skills

Committed MCP configs (`.mcp.json` Claude Code, `.vscode/mcp.json` VS Code Copilot,
`opencode.json` OpenCode) start two servers: `shadcn` (the repo's own CLI, run in `apps/web`, so it
sees our `components.json` and the `@reui` registry) and `reui` (hosted; each developer signs in
once with a free ReUI account). Agents without a project config (Antigravity, Codex) add the same
two entries to their user config. Skills are restored by `pnpm install` (`pnpm skills:install`):
`shadcn` from `skills-lock.json`, and the skills that dependencies ship (TanStack Table) once
approved under `permissions` in `pnpm-workspace.yaml`. Both land in the gitignored
`.agents/skills/` (read by OpenCode, Copilot, Antigravity, Codex) and `.claude/skills/`. Before
building UI, search the registries through MCP; then add with `ui:add`, never by pasting code.

Feature and app code builds UI from those primitives, never from raw interactive elements:

- web: no `<button>`, `<input>`, `<label>`, `<select>`, `<option>`, `<textarea>`, `<a>`, `<img>`,
  `<hr>`, `<table>`, `<dialog>` outside `components/ui` (`react/forbid-elements`). Layout tags
  (`div`, `section`, `ul`, `form`, …) are fine. Links use `next/link`, images `next/image`.
- mobile: no `Text`, `TextInput`, `Button`, `Switch`, `Modal`, `Image`, `Touchable*` or
  `StyleSheet` from `react-native`; use `@/components/ui/*` and Uniwind classes.
- Text a user reads comes from `t()`: no JSX text, `{'literal'}`, `{cond ? 'a' : 'b'}`, template
  literals or `placeholder`/`title`/`aria-label`/`alt`/`label` literals
  (`i18next/no-literal-string`). A brand name is a constant in `lib/`, not JSX text.
- Colors only as theme tokens (`bg-primary`, `text-muted-foreground`): no Tailwind palette classes
  (`bg-red-500`), arbitrary colors (`bg-[#f00]`) or color literals (`repo/no-raw-color`).

## One library per job

Use the listed library; its competitors are banned by `lint:deps` (`one-library-per-job`).
Not installed yet? Add the listed one (catalog if more than one workspace uses it), never another.

| Job                  | Library                                                      | Not                                        |
| -------------------- | ------------------------------------------------------------ | ------------------------------------------ |
| Dates                | `date-fns`, through `packages/client/src/date`               | dayjs, moment, luxon                       |
| Generic utilities    | native JS first, then `es-toolkit`                           | lodash, underscore, ramda                  |
| Generic React hooks  | `ahooks`                                                     | react-use, usehooks-ts, @uidotdev/usehooks |
| Validation / schemas | `zod`, in `packages/contracts` (apps: only `lib/env.ts`)     | yup, joi, class-validator                  |
| Forms                | `react-hook-form` via `useZodForm` (`@repo/client`)          | formik                                     |
| Server state         | `@tanstack/react-query`, hooks in `packages/client` only     | swr, hand-written fetch state              |
| Client state         | `zustand`, stores in `packages/client`                       | redux, jotai, mobx, recoil                 |
| URL state (web)      | `nuqs`, through `useListUrl`                                 | hand-written `URLSearchParams`             |
| HTTP                 | `axios`, only in `packages/client/src/http`                  | fetch in components, got, ky               |
| Styling              | Tailwind (web), Uniwind (mobile), tokens from `@repo/theme`  | styled-components, emotion, nativewind     |
| UI primitives        | shadcn (web), React Native Reusables (mobile)                | another component kit                      |
| Icons                | `@hugeicons/react` (web), `@hugeicons/react-native` (mobile) | a second icon set                          |

## Comments

Write a comment only when it carries information the code can't:

- a business rule (`// Another owner's task is "not found": don't reveal it exists.`),
- a non-obvious constraint (`// Android has no combined date-time dialog.`),
- a workaround with its reason and, if any, the condition to remove it.

Use `/** … */` on exported functions/types only when the name and types don't fully explain the
contract. Never: restate the code, leave commented-out code, write TODOs without an owner/issue,
or keep change logs in comments.

## Code shape

- Prefer plain functions and data over classes, except where the framework needs them (Nest).
- Early returns over nested conditions. No `else` after `return`.
- API modules throw only `new AppException(ErrorCode.X)` (`repo/app-exception-only`); a plain
  `Error` reaches clients as a 500. Queue processors may throw `Error` (BullMQ retries it).
- Handle errors where you can do something about them; otherwise let them propagate to the global
  handler (API filter, react-query `onError`, form `setServerErrors`).
- No `any`, no `!` non-null assertions, no `@ts-ignore`; object types are `interface`s.
- No `as` casts except at a verified boundary, with the reason
  (`// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- <why it is safe>`).
- Size: file ≤ 300 lines, function ≤ 60 lines (component ≤ 150), complexity ≤ 10, nesting depth
  ≤ 3, ≤ 4 parameters (pass an object), no nested ternaries. Over the limit means split it: a
  sub-component, a hook, a policy function. Specs and generated UI are exempt. Cognitive
  complexity ≤ 15 (sonarjs); two identical functions fail lint, copied blocks of 8+ lines fail
  jscpd: extract them to their home instead.
- Pure business rules in their own module (`*.policy.ts`) so they can be tested in isolation.
