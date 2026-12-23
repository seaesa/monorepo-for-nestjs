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
3. It is a hook every feature may use → `apps/mobile/src/hooks/use-current-location.ts`,
   exported as `useCurrentLocation()`, returning `{ locate, status }`.
4. The task form owns the UI around it (`features/tasks/components/location-field.tsx`).

Same reasoning for anything else: the most specific home that every user of the code can import
without breaking a boundary. If only one component uses it, keep it in that component's file.

## Exports and files

- Named exports only (except Next.js/Expo route files, which must default-export).
- One main export per file; small private helpers stay in the same file.
- **The file is named after its main export** (`repo/file-export-name`): `use-task-page.ts` exports
  `useTaskPage`, `components/task-list.tsx` exports `TaskList`, `tasks.service.ts` exports
  `TasksService` (or `Tasks`). Several components in one file: the others stay private.
- **Names** (`repo/naming`): types, interfaces, classes and enums in PascalCase, no `I` prefix; a
  boolean variable or state reads as a question: `isOpen`, `hasError`, `canEdit`, `shouldRetry`.
- **Imports** (`repo/no-deep-relative-import`, oxfmt `sortImports`): `./x` and `../x` for a
  neighbour; anything two or more folders away goes through the alias: `@/…` (`src/`) in an app,
  `#/…` (the `imports` field of `package.json`, `./src/*.ts`) inside a package. `@/` cannot be
  used in a package: the app that bundles it would read it as its own `src/`. `pnpm format` orders
  imports in blank-line groups: side effects, `node:` builtins, npm packages, `@repo/*`, `@/` and
  `#/`, `../`, `./`, then stylesheets.
- A package exposes its public API from `src/index.ts` only.
- No barrel files inside apps (`index.ts` in `apps/web`, `apps/mobile/src`; `lint:deps`).
- **A hook lives in a `use-*.ts(x)` file** named after it (`useCurrentLocation` →
  `use-current-location.ts`). Exceptions: `*.queries.ts` (react-query hooks of one feature) and
  `*-store.ts` (zustand stores). (`repo/hook-file`)
- **A role folder holds its role, and the role's name pins its folder** (`roles` in
  `structure.config.json`, `lint:structure`): `use-*.ts(x)` only in a `hooks/` folder (the app's,
  the package's or the feature's) and `hooks/` only `use-*`; `*-store.ts` only in `stores/` and
  `stores/` only stores; `.tsx` only in routes, `components/`, `providers/` or a `use-*.tsx` hook.
  Plain helpers go in `lib/` (or `device/<capability>/` for a native API).
- **An area gets its folder** (`groups`, `forbid` and `pairs` in `structure.config.json`): four
  files starting with the same word (`run-view`, `run-list`, `run-plate`, `run`) move into `run/`;
  name a split file after what it holds, never `utils`, `helpers`, `x-a`/`x-b` or `x-parts`; at
  most three folders inside a feature; a spec has the same name as the file it tests (several specs for one file are
  `<file>.<scenario>.spec.ts`). API and package specs sit beside
  that file; web and mobile specs sit in a `__tests__/` folder beside it, so a folder of screens
  and rules lists only code. Grouping treats `todos` and `todo-sections` as one word.
- **`components/` folders hold components only:** `.tsx` files that export PascalCase components.
  No hooks, helpers, constants or types exported from there; move them next to their users in
  `hooks/` or `lib/`. (`repo/components-only`)

## Generated UI primitives

`apps/web/src/components/ui` (ReUI and shadcn) and `apps/mobile/src/components/ui` (React Native Reusables)
are generated and locked by hash (`ui.lock.json` beside each folder, `pnpm lint:ui`). Never edit
them by hand. Add or update a primitive only with `pnpm --filter <web|mobile> ui:add <name>`,
which formats and re-locks. To change how a primitive looks or behaves, wrap it in a sibling
folder named for the purpose (`components/form/text-field.tsx` wraps `ui/input`).

Every web component lives in `components/ui` and has one source, the first that has it:

1. **ReUI**: badge, alert, data-grid, stepper, timeline… The first line of the file says so.
2. **shadcn**: what ReUI does not ship. ReUI builds on shadcn and has no button, input, card or
   dialog of its own, so most of the folder is shadcn's.
3. **Our own part** in `components/design-system`, only when no registry has it.

`pnpm --filter web ui:add <name>` picks the source. It installs components only, moves ReUI's into
`components/ui`, and swaps the shadcn copy another item brings along. `pnpm lint:ui` fails on a
shadcn copy of a component ReUI ships.

Before building a screen, a section or a part by hand, read how others built it:

1. **ReUI's free examples** for the component, `https://reui.io/components/<name>.md`, then
   `shadcn view @reui/c-<name>-<n>`. ReUI's "Button" or "Card" page is a set of ways to use the
   shadcn one, not a second component.
2. **blocks.so** for a whole section (sign-in, figures, upload, settings): https://blocks.so, then
   `shadcn view @blocks-so/<name>`.
3. **shadcn's blocks**: `shadcn view <name>` for `login-01`…`05`, `signup-01`…`05`,
   `sidebar-01`…`16`, `dashboard-01`.
4. **shadcn.io** for a part neither registry has (file upload, date input, tags input, image
   cropper, tour): `https://www.shadcn.io/ui/<name>.md`, the parts, props and keyboard use. It is an
   independent site, not shadcn/ui. Read the page only: its `button` and `input` are a second copy
   of ours, installing takes a personal token, and its paid blocks may not go into a starter kit.

ReUI's own blocks and templates are paid: look at the previews, there is no source to read.

All four are references and `ui:add` refuses them. Take the arrangement and the idea, then build it to
fit the feature: parts from `components/ui`, a file named for its purpose
(`form-card.tsx`, not `login-08.tsx`), `<Text>` for `<p>`/`<h3>`, Hugeicons, colour tokens,
translations, our forms, and the loading, empty and error states a sample leaves out.

Lists and tables use `DataTable`, our wrapper of ReUI's data grid (`apps/web/AGENTS.md`).

Search for the component: `pnpm exec shadcn search @reui @shadcn -q <what>` in `apps/web` (or the
`shadcn` MCP server). A feature file named like a registry item (`timeline.tsx`, `stepper.tsx`)
fails `repo/registry-first`: add the item instead (`tools/lint/ui-registry.json` holds the names;
`pnpm ui:registry` refreshes it after a registry upgrade). It reads only the file name, so it is a
reminder to search, not a barrier: renaming the file is not the fix.

A part in `components/design-system/` is a named variant of a ReUI or shadcn part and imports one
from `components/ui` (`repo/design-system-part`). A part with nothing to build
on (typography, a link) is listed with its reason in `tools/lint/design-system-primitives.json`;
that list is reviewed, so moving a look out of a screen into a new hand-built part is not a way
round `feature-markup`.

Feature and route markup composes components; it does not style plain elements
(`repo/feature-markup`). A `div`, `span`, `section`, `ul`, `li`, `Link` or `Image` there may only
carry layout classes (flex, grid, gap, padding, margin, size, position, overflow); colour, type,
border, radius, shadow and effects live in a component. Classes are written where they are used (a
string, `cn(...)` with strings, objects or arrays, a ternary, `a || b`) or come from a constant in
the same file; a class list from elsewhere is refused, except a passed `className` prop. Text is `<Text>` and inline links
`<TextLink>` (`components/design-system/`), never `<p>`/`<h1>`…`<h6>` (`react/forbid-elements`).
A look the design needs twice becomes a variant there, not a class string copied between features.

## One way to do a thing

When a second way of doing something appears (a helper, a component, a pattern), it replaces the
first in the same change: move every caller, delete the old one, and ban it so it cannot come
back: `repo/preferred-library` for an import, an ast-grep rule (`tools/ast-grep/rules/`, with a
test case) for a code shape. Fixing a rule in one place means finding its other copies
(`rg`, jscpd) and fixing them too, or moving the rule to one home they all call.

## List state lives in the URL

A list's filter, search, sort, tab, period and page are read from and written to the URL
(`features/<f>/hooks/use-<list>-url.ts` on `useListUrl`); the control shows the URL value and the
query sends it, so the screen, the address bar and the request cannot disagree. `useState` for
such a value is refused (`web-list-state-in-url`). The browser tests (`apps/web/e2e`) check the
round trip: pick a filter → URL → request, open a URL → control shows it → request.
Search params go through nuqs only (`useListUrl`, `useQueryState(s)` with parsers); `useSearchParams`
and a hand-built query string are refused (`web-url-through-nuqs`).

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
- An API module is used by another only through its `*.module.ts` (Nest `imports`), its
  `*.service.ts` (injection) and its `api/` folder; everything else in its folder is private
  (`api-module-isolation`). `api/` holds plain functions over a transaction the module publishes
  (no providers): it is the bottom of the module, never imports the module's features, and a
  service it needs is passed in and imported as a type only. Each file there is used by another
  module or by two features of its own module (`tools/lint/module-api.mjs`); one feature's helper
  lives in that feature. Code two modules need belongs to the module that owns its tables, in its
  `api/`; there is no shared `domain/` folder. Features that write the same tables are one context:
  one module folder (`modules/<context>/`) with the features inside it and `api/` as the kernel
  they share. `forwardRef` is refused (`api-no-forward-ref`). A pure rule the clients also need
  goes to `packages/contracts`.
- Which module may use which is listed in `MODULE_DEPS` (`.dependency-cruiser.cjs`); a new edge is a
  reviewed change, a new module folder must be added there, and edges point one way. A model lives
  in `apps/api/prisma/schema/<module>.prisma` and only that module writes it
  (`repo/prisma-model-ownership`): reads are free, so a screen or report joins in one query, but a
  create, update or delete of another module's table (nested writes and raw SQL included) goes
  through that module's service, where the table's rules live. `connect` to another module's
  record only sets a foreign key and is allowed. A new model goes in its module's schema file; one
  with no module file fails closed.
- Jobs, mail, push, socket events and uploads run after the transaction returns, never inside a
  `@Transactional()` method or a `$transaction` callback (`no-side-effect-in-transaction`).
