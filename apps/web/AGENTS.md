<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# apps/web: Next.js (App Router)

Read the root `AGENTS.md` first. Data layer: `packages/client/AGENTS.md`. Tokens:
`packages/theme/AGENTS.md`.

## Layout

```
src/
  app/                      routes only; thin: read params, compose feature components
    (auth)/                 signed-out pages (login, register, forgot/reset password)
    (app)/                  signed-in pages (overview, tasks) in the sidebar shell
    verify-email/           reachable signed in or out (email link)
  components/
    ui/                     ReUI components (first line says so), shadcn for the rest (generated, style base-vega); locked, never edit
    form/                   TextField, PasswordField, FormError, SubmitButton: react-hook-form bindings for ui/; FormNotice: what replaces a form page once done; FormCard: the card a signed-out page sits in
    <purpose>/              your variants of ui/ primitives (wrap, don't edit ui/)
    providers.tsx           configureClient (cookie mode), query client, i18n, theme, session
  hooks/                    app-wide hooks, one per use-*.ts file
  features/<feature>/components/   feature UI ('use client' where interactive)
  lib/                      env.ts (t3 env: the only process.env reader), cookies.ts, locale.ts (server-only), utils.ts (cn)
```

## Rules

- **Session:** cookie mode. The API sets httpOnly cookies; this app never touches tokens.
  `SessionGate` in the `(auth)`/`(app)` layouts redirects by session status. Server components
  don't call the authenticated API; data is fetched on the client through `@repo/client` hooks.
- **Data:** only hooks from `@repo/client`. No `fetch`/axios in components, no query keys here.
- **Forms:** `useZodForm(contractSchema)`, `<TextField form name label />`, `<FormError form />`,
  `<SubmitButton>`, submit with `m.mutate(values, { onError: (e) => setServerErrors(form, e) })`.
  Auth forms take their state from `@repo/client` (`useLoginForm`…). Errors show on submit, never on
  entering or leaving a field.
- **Failed actions:** `createQueryClient({ onError })` in `providers.tsx` toasts every failed
  mutation, so no screen handles it; one whose form shows the error sets `meta: { silent: true }`.
- **Titles:** each page exports `generateMetadata` with `getServerT()` (`lib/locale.ts`).
- **Text:** `useTranslation('<namespace>')`. The locale comes from the `locale` cookie (server
  render) and `usePreferencesStore` (client); changing it rewrites the cookie and refreshes.
- **URL state:** filters, search and page live in search params (`/tasks?status=DONE`) through
  `features/<f>/hooks/use-<list>-url.ts` (nuqs `useQueryStates`). Wrap the list in
  `<Suspense>`; never call `history.replaceState` by hand.
- **Lists:** `useTaskListUrl()` → `useTaskFeed(list)` → `ListStates` (loading, error with retry,
  empty) + a "Load more" button; status tabs use `FilterTabs`. Pass `isLoadingError`, not `isError`:
  a failed refresh must not take away rows already on screen.
- **Styling generated parts:** `@shadcn/lint` lets a call site only place a `components/ui` part (layout; containers such as `CardContent` or `TableCell` also take spacing and type). A look the design repeats becomes a named `look` (and `tone`, `isSelected`…) on a wrapper in `components/design-system/` (e.g. `button.tsx` re-exporting `Button` with `look: 'inline' | 'row'`), the only folder allowed to restyle them. A runtime value reaches a class through a CSS custom property (`style={{ '--dot': color }}` with `bg-(--dot)`; typed in `src/css-properties.d.ts`). A size off the spacing scale gets a name in the `@theme` block of `styles/globals.css` (`--spacing-viewer: 75vh` → `h-viewer`), never `h-[75vh]`. No raw colours, inline styles or dynamic class strings.
- **Markup in features and routes:** search the registries first (`pnpm exec shadcn search @reui @shadcn -q <what>`); add what exists (`ui:add`), then compose. Plain `div`/`span`/`section`/`Link` take layout classes only (`repo/feature-markup`); text is `<Text as size tone weight>` and inline links `<TextLink>` from `components/design-system/`; no `<p>`/`<h1>`…`<h6>`. A file named like a registry item is refused (`repo/registry-first`). Details: `docs/agents/conventions.md`.
- **Browser tests:** `apps/web/e2e` (Playwright): `pnpm --filter web test:browser` with the API and web running (`API_URL`, `WEB_URL`; `PW_CHANNEL=chrome` uses the installed Chrome). A new page → `pages.e2e-spec.ts`; a new list filter → a round-trip test like `task-list.e2e-spec.ts`.
- **Before building a screen or section by hand,** read a reference: ReUI's free examples (`https://reui.io/components/<name>.md`), blocks.so (`pnpm exec shadcn view @blocks-so/<name>`), shadcn's blocks (`shadcn view login-01`), shadcn.io for a part no registry has (`https://www.shadcn.io/ui/<name>.md`). Nothing of it is installed (`ui:add` refuses): take the arrangement and build it from our parts, named for its purpose. Steps: `docs/agents/conventions.md`.
- **Signed-in pages:** the `(app)` layout is the shadcn sidebar with `components/app-sidebar.tsx`; a new page gets its line there. A page is `<PageHeader>` (bar with the title and main actions) then `<PageBody>`, full width; content sits in cards.
- **Figures and states:** a number is never bare text in a plain card. Every figure is a `<StatCard>` (label, value, icon, a note on what it compares with; `badge` or `Progress` when the data has it), one per screen `isFeatured`. Every status is ReUI's `<Badge>` in its `-light` variant (`success-light`, `info-light`, `warning-light`, `destructive-light`, or `secondary` for neutral) with `radius="full"`, and every change a `<TrendBadge>`; a colour means the same everywhere. A daily series is a `<WeekChart>`. Show only figures the API really has.
- **Tables:** a screen with columns uses `DataTable` (`components/design-system/data-table/`), our
  wrapper of ReUI's data grid: `useDataTable({ id, columns, data })` (`hooks/use-data-table.ts`) →
  `<DataTable table={…} />`, with "Load more" in `footer`. Columns are `DataColumn`s
  (`lib/data-table.ts`) with `label: (t) => t('tasks:fields.title')`; hidden columns are saved per table `id` in the
  preferences store. `sorting: 'rows'` only when every row is loaded. Need more (resizing, pinning,
  row click, expanded rows)? Pass the grid's own option through `DataTable` (`tableLayout`,
  `onRowClick`, a column's `meta`) before writing anything; never use `ui/data-grid` in a feature
  or hand-build a `<Table>` for a list. Example: `features/tasks/components/task-list.tsx`.
- **UI:** add components with `pnpm --filter web ui:add <name>`; it takes ReUI's when ReUI ships the
  name and shadcn's otherwise, so no component exists twice; never hand-write, copy or edit one. The wrapper answers
  **No** to every overwrite prompt (an item needing a primitive we have keeps ours; to update a
  primitive, delete it and add it again) and stamps each ReUI file with `// @ts-nocheck` before
  locking: ReUI is not written for `noUncheckedIndexedAccess`, so, like `skipLibCheck`, errors
  inside it are not ours, while its props are still type-checked where we use it. Never skip or
  patch a ReUI component for failing strict typecheck; change it in a wrapper in
  `components/design-system/`.
  Base UI is strict about context (e.g. `Menu.GroupLabel` inside `Menu.Group`). Use token classes
  (`bg-background`, `text-muted-foreground`); never raw colors or new tokens here.
- **Theme and language:** `PreferencesMenuItems` in the user menu and, signed out, in `SettingsButton`. `next-themes` (`ThemeProvider`) holds the theme; the shared preferences `theme` is used by mobile.
- **Paths:** every link and redirect takes its path from `routes` in `src/lib/routes.ts`
  (`href={routes.tasks()}`); a path written as a string is an ast-grep error
  (`app-route-from-map`). Renaming a page = rename its folder + the entry in `routes.ts`. A page
  the API links to in an email is also in `appLinks` (`@repo/contracts`); a spec checks it exists. A page with a parameter gets its own entry (``task: (id: string) => `/tasks/${id}` as const``); never extend a route by hand (`${routes.tasks()}/…` is also an error). A link carrying list filters builds its query with that page's nuqs parsers (`createSerializer(PARSERS)(routes.tasks(), { … })`).
- **Typed routes:** `PageProps<'/route'>` needs `next typegen` (run by `typecheck`).
- **Env:** only `NEXT_PUBLIC_*` reaches the browser; declare it in `src/lib/env.ts`, `.env.example` and the Dockerfile `ARG`; required in production.

## Done

`pnpm lint && pnpm --filter web typecheck && pnpm --filter web build`.
