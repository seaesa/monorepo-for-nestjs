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
    (app)/                  signed-in pages (overview, tasks, settings) in the sidebar shell
    verify-email/           reachable signed in or out (email link)
  components/
    ui/                     shadcn components (generated, style base-vega); locked, never edit
    reui/                   ReUI components from the @reui registry (generated, stamped @ts-nocheck); locked, never edit
    form/                   TextField, FormError: react-hook-form bindings for ui/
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
  submit with `m.mutate(values, { onError: (e) => setServerErrors(form, e) })`.
- **Text:** `useTranslation('<namespace>')`. The locale comes from the `locale` cookie (server
  render) and `usePreferencesStore` (client); changing it rewrites the cookie and refreshes.
- **URL state:** filters, search and page live in search params (`/tasks?status=DONE`) through
  `features/<f>/hooks/use-<list>-url.ts`, built on `useListUrl` (nuqs). Wrap the list in
  `<Suspense>`; never call `history.replaceState` by hand.
- **Lists:** `useTaskListUrl()` → `useTaskPage(list)` → `ListStates` (loading, error with retry,
  empty) + `ListPagination`; status tabs use `FilterTabs`.
- **Styling generated parts:** `@shadcn/lint` lets a call site only place a `components/ui` part (layout; containers such as `CardContent` or `TableCell` also take spacing and type). A look the design repeats becomes a named `look` (and `tone`, `isSelected`…) on a wrapper in `components/design-system/` (e.g. `button.tsx` re-exporting `Button` with `look: 'inline' | 'row'`), the only folder allowed to restyle them. A runtime value reaches a class through a CSS custom property (`style={{ '--dot': color }}` with `bg-(--dot)`; typed in `src/css-properties.d.ts`). A size off the spacing scale gets a name in the `@theme` block of `styles/globals.css` (`--spacing-viewer: 75vh` → `h-viewer`), never `h-[75vh]`. No raw colours, inline styles or dynamic class strings.
- **Markup in features and routes:** search the registries first (`pnpm exec shadcn search @shadcn @reui -q <what>`); add what exists (`ui:add`), then compose. Plain `div`/`span`/`section`/`Link` take layout classes only (`repo/feature-markup`); text is `<Text as size tone weight>` and inline links `<TextLink>` from `components/design-system/`; no `<p>`/`<h1>`…`<h6>`. A file named like a registry item is refused (`repo/registry-first`). Details: `docs/agents/conventions.md`.
- **Browser tests:** `apps/web/e2e` (Playwright): `pnpm --filter web test:browser` with the API and web running (`API_URL`, `WEB_URL`; `PW_CHANNEL=chrome` uses the installed Chrome). A new page → `pages.e2e-spec.ts`; a new list filter → a round-trip test like `task-list.e2e-spec.ts`.
- **Layout ideas:** `pnpm exec shadcn view @blocks-so/<name>` shows a finished block (stats, sidebars, tables; list at https://blocks.so). Read it for the arrangement and build it from our parts: its code carries sample data and looks the lint refuses.
- **Signed-in pages:** the `(app)` layout is the shadcn sidebar with `components/app-sidebar.tsx`; a new page gets its line there. A page is `<PageHeader>` (bar with the title and main actions) then `<PageBody>`, full width; content sits in cards.
- **Figures and states:** a number is never bare text in a plain card. Every figure is a `<StatCard>` (label, value, icon, a note on what it compares with; `badge` or `Progress` when the data has it), one per screen `isFeatured`. Every status is a `<ToneBadge>` and every change a `<TrendBadge>`; a tone means the same everywhere (`src/lib/tone.ts`). A daily series is a `<WeekChart>`. Show only figures the API really has.
- **Tables:** a screen with columns uses the kit in `components/design-system/data-table/`:
  `useDataTable({ id, columns, data })` (`hooks/use-data-table.ts`) → `<PagedTable>` for a
  page-numbered API list (`useXPage(list)` + `ListPagination`), `<DataTable>` when every row is
  loaded (`sorting: 'rows'`). Columns are `DataColumn`s (`lib/data-table.ts`) with
  `label: (t) => t('tasks:fields.title')`; hidden columns are saved per table `id` in the
  preferences store. Never hand-build a `<Table>` for a list. Example:
  `features/tasks/components/task-list.tsx`.
- **UI:** add primitives with `pnpm --filter web ui:add <name>` and ReUI components with
  `ui:add @reui/<name>`; never hand-write, copy or edit one shadcn or ReUI has. The wrapper answers
  **No** to every overwrite prompt (an item needing a primitive we have keeps ours; to update a
  primitive, delete it and add it again) and stamps each ReUI file with `// @ts-nocheck` before
  locking: ReUI is not written for `noUncheckedIndexedAccess`, so, like `skipLibCheck`, errors
  inside it are not ours, while its props are still type-checked where we use it. Never skip or
  patch a ReUI component for failing strict typecheck; change it in a wrapper in
  `components/design-system/`.
  Base UI is strict about context (e.g. `Menu.GroupLabel` inside `Menu.Group`). Use token classes
  (`bg-background`, `text-muted-foreground`); never raw colors or new tokens here.
- **Theme:** `next-themes` (`ThemeProvider`); the shared preferences `theme` is used by mobile.
- **Paths:** every link and redirect takes its path from `routes` in `src/lib/routes.ts`
  (`href={routes.tasks()}`); a path written as a string is an ast-grep error
  (`app-route-from-map`). Renaming a page = rename its folder + the entry in `routes.ts`. A page
  the API links to in an email is also in `appLinks` (`@repo/contracts`); a spec checks it exists. A page with a parameter gets its own entry (``task: (id: string) => `/tasks/${id}` as const``); never extend a route by hand (`${routes.tasks()}/…` is also an error). A link carrying list filters builds its query with that page's nuqs parsers (`createSerializer(PARSERS)(routes.tasks(), { … })`).
- **Typed routes:** `PageProps<'/route'>` needs `next typegen` (run by `typecheck`).
- **Env:** only `NEXT_PUBLIC_*` reaches the browser; declare it in `src/lib/env.ts`, `.env.example` and the Dockerfile `ARG`; required in production.

## Done

`pnpm lint && pnpm --filter web typecheck && pnpm --filter web build`.
