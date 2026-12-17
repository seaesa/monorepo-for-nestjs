# Quality gates

`pnpm check` first builds the packages and the Prisma client (`pnpm generate`), so a fresh clone
lints and formats the same as a warm one. Then it runs all of these; CI runs `pnpm check` and the API e2e suite on every push/PR.

| Gate           | Tool                             | Catches                                                              |
| -------------- | -------------------------------- | -------------------------------------------------------------------- |
| `generate`     | turbo, prisma, openapi export    | theme, Prisma client and `apps/api/openapi.json` (CI fails if stale) |
| `format:check` | oxfmt                            | formatting, import order, Tailwind class order                       |
| `lint:pkg`     | sherif                           | inconsistent dependency versions, workspace hygiene                  |
| `lint:ui`      | `tools/lint/ui-lock.mjs`         | hand edits to generated `components/ui` (hash lock)                  |
| `lint:disable` | git grep                         | blanket `oxlint-disable` comments (no rule named)                    |
| `lint:dead`    | knip                             | unused files, exports and dependencies                               |
| `lint:deps`    | dependency-cruiser               | cycles, boundaries, barrels, banned/duplicate libraries              |
| `lint:spell`   | cspell                           | typos in code and docs (project words: `.cspell/project-words.txt`)  |
| `lint:dup`     | jscpd                            | any copy-pasted block (threshold 0, 8+ lines, 70+ tokens)            |
| `lint`         | oxlint (type-aware) + JS plugins | correctness, size/complexity, naming, casts, i18n, repo conventions  |
| `lint:types`   | type-coverage                    | share of typed identifiers ≥ 98.5% per workspace (no new `any`)      |
| `typecheck`    | tsc                              | types                                                                |
| `test`         | Vitest                           | business rules; random order; per-package coverage floor             |
| `build`        | turbo                            | every package and app builds                                         |

## Lint config

One `.oxlintrc.json` at the repo root lints every workspace in one run (a few seconds,
type-aware through each file's nearest `tsconfig`). Workspaces have no lint config or script.
It `extends` `tools/lint/oxlint.base.json`, the rule set shared with the sibling monorepo; the root
file only adds this repo's overrides (API bans, allowed axios paths, ignore patterns). Change a
rule for both repos in the base file; see `tools/README.md`.

- Rules for one area go in an `overrides` entry by glob (`apps/web/**`, `**/components/ui/**`).
  An override that turns off a plugin rule must list that plugin in its own `plugins`, or the
  rule stays on.
- ESLint-only rules (React Compiler hooks, TanStack Query, turbo env vars) run inside oxlint via
  `jsPlugins`; there is no ESLint in the repo.
- `denyWarnings` and `reportUnusedDisableDirectives` are set in the base config: a warning fails CI.
- Published plugins first: `eslint-plugin-sonarjs` (cognitive complexity, identical functions,
  collapsible ifs, dead stores, repeated literals), `@eslint-react` (React 19 idioms,
  leaked timers/listeners/observers), `eslint-plugin-better-tailwindcss` (conflicting, duplicate,
  deprecated classes), `eslint-plugin-check-file` (kebab-case folders; route
  folders allow `(group)`/`[id]`), `eslint-plugin-i18next` (`no-literal-string`: JSX text,
  `{'x'}`, ternaries, template literals and text props in web/mobile), oxlint `jest` rules, which also cover Vitest (no
  snapshots, no `.only`/`.skip`).
- What no plugin covers lives in `tools/lint/oxlint-plugin-repo.mjs` (`repo/*`): `hook-file`,
  `components-only`, `no-raw-color`, `endpoint-return-type`, `app-exception-only` (API modules
  except processors throw only `AppException`), `comment-hygiene` (a disable names its rule and a
  `-- reason`; a TODO links an issue), `preferred-library` (one library per job; the error names
  the chosen one), `file-export-name` (the file's name matches its main export), `naming`
  (PascalCase types, no `I` prefix, boolean prefixes). Area bans use
  `no-restricted-imports` (Nest `@Get`/`@Body`/`HttpException` in API modules, raw `react-native`
  primitives in mobile), `no-restricted-globals` (`fetch` in web/mobile) and
  `react/forbid-elements` (raw HTML controls in web).
- Type rules beyond `strict`: no `!` non-null assertions, no conditions that are always
  true/false, exhaustive `switch` on unions, no `@ts-ignore`, `interface` for object types, no
  default exports outside route files and tool configs.
- Agents get the same rules while they write: `.claude/settings.json` runs
  `tools/agent/lint-edited-file.sh` after every edit (format, oxlint, ast-grep, file placement)
  and feeds failures back (needs `jq`). Before the agent stops, `tools/agent/review-new-surface.mjs`
  lists the new surface of the uncommitted change (API routes and query params, source files, package
  exports, constants), each item once per session (what it already said is kept under
  `.git/claude-surface/`): the agent reuses what exists or names what it checked and why it fell
  short ("One way to do a thing" in `docs/agents/conventions.md`). Fix the code, not the rule: a change to lint, test, CI or
  type settings is only accepted after a person reads it.
- Size and shape limits are global (`max-lines`, `max-lines-per-function`, `complexity`,
  `max-depth`, `max-params`, `no-nested-ternary`, `unicorn/filename-case`); specs and
  `components/ui` are exempt by override. See `docs/agents/conventions.md`.
- The API checks the contract at test time: `apps/api/src/contract-coverage.spec.ts` fails when a
  contract route has no `@Endpoint` handler, two handlers, or a handler binds a route the
  contract doesn't have.
- Turning a rule off needs a reason. Prefer a narrow override to a global off; per line,
  `// oxlint-disable-next-line <rule> -- <reason>` only when the code is right and the rule wrong.
  A disable without a rule and a reason fails (`repo/comment-hygiene`, `lint:disable`), and so
  does one that no longer suppresses anything (`--report-unused-disable-directives`).
- A new rule that fails existing code lands with the fixes in the same change.

## Placement, env and database rules

- `pnpm lint:structure`: every tracked file must match a pattern in `structure.config.json`.
  New kinds of files need a new pattern there (a tooling change, so a person adds it).
  A service needs a `.spec.ts` next to it, a controller needs its contract in
  `packages/contracts/src/modules/`.
- `pnpm lint:env`: each app's variables are declared in its zod schema (`env.ts`) and listed in
  its `.env.example`; build-time-only variables are listed in `env.config.json` with the reason.
- `pnpm lint:workspaces`: every workspace with TypeScript sources has `typeCoverage.atLeast`,
  every workspace with tests has a `test` script and vitest `thresholds`, every app is in
  `env.config.json`. A gate whose config is missing would otherwise pass on its defaults.
- `pnpm lint:db`: prisma-lint (`apps/api/.prismalintrc.json`): models are singular PascalCase
  mapped to plural snake_case tables, fields camelCase mapped to snake_case, every model has
  `id`, `createdAt`, `updatedAt`, every relation field is indexed.
- `repo/prisma-model-ownership`: a model belongs to the module named by its schema file
  (`apps/api/prisma/schema/tasks.prisma` → `modules/tasks/`). Only that module writes it
  (`create`/`update`/`upsert`/`delete`, a nested write in `data`, `INSERT`/`UPDATE`/`DELETE` in raw
  SQL), whatever the client variable is called; any module may read it, joins included. To change
  another module's table, call that module's service.
- ast-grep (`pnpm lint:ast`, rules in `tools/ast-grep/rules/repo.yml`): no `'use client'` on route files,
  no `z.any()`, query keys only from the shared key factories, no sleeps in tests.
- On PRs, `mutation.yml` runs Stryker (`pnpm --filter api test:mutation`) over the changed services
  and `src/common` files; the score must stay at or above `thresholds.break` in `apps/api/stryker.config.json`.

## Fixing a failure

- Fix the cause; don't silence the tool. A disable comment needs a reason on the same line, and a
  config-level exception needs the reason in the commit message.
- knip "unused export": delete it, or stop exporting it.
- jscpd clone: extract the shared part to its proper home (see `conventions.md`), or accept the
  duplication if the two copies will diverge (web vs mobile screens), and say so in review.
- cspell: real word → add to `.cspell/project-words.txt`; typo → fix it.

## Git hooks (lefthook)

`lefthook.yml` is shared with the sibling monorepo.

- pre-commit: gitleaks (staged secrets), oxfmt and `oxlint --fix` (both re-stage the fix), cspell on
  staged files.
- commit-msg: commitlint. Scopes come from folder names (apps, packages, API modules, web/mobile
  features) plus `repo`, `ci`, `deps`, `docs`, `tooling`, `release`; a new feature is a scope at once.
- pre-push (parallel): `typecheck`, `lint:deps`, `lint:dead`, `lint:pkg`, `lint:ui`.

Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`, `style`, `revert`.
Subject in the imperative, lower case, no period: `feat(api): add task reminders`.

## CI gates beyond `pnpm check`

`.github/workflows/ci.yml` runs `pnpm check`, then on pull requests:

- **Stale artifacts**: `git diff --exit-code` after `pnpm generate`. Commit regenerated files.
- **diff-cover ≥ 80%**: lines a PR adds or changes must be covered by tests (Vitest cobertura
  reports). The per-package `coverage.thresholds` in each `vitest.config.mts` is today's floor: raise it
  when tests grow, never lower it.
- **Migration safety**: `pnpm --filter api db:lint` runs squawk (`apps/api/.squawk.toml`) on
  migrations the branch adds or edits. Prisma generates neither of the two things squawk asks
  for, so add them by hand: start every `migration.sql` with `SET lock_timeout = '5s';` and
  `SET statement_timeout = '60s';`, and map every `DateTime` to `@db.Timestamptz(3)`. Squawk
  assumes a transaction (Prisma runs each file as one). In the e2e job `db:check` fails when `prisma/schema/` and the
  migrations disagree (a schema change without `prisma migrate dev`).
- **API fuzzing**: the e2e job builds the API and runs `pnpm --filter api fuzz` (Schemathesis
  against `/openapi.json`, config `apps/api/schemathesis.toml`). It fails on a 5xx, a response that
  breaks the contract, valid input the API rejects and invalid input it accepts.
- **API contract**: oasdiff compares `apps/api/openapi.json` with the base branch and fails on a
  breaking change. Old mobile builds keep calling the API; break it only on purpose, with the
  `breaking-api` label.
- Commit messages of every PR commit go through commitlint.

## Pull requests and releases

- `.github/pull_request_template.md`: the checklist a reviewer expects to be ticked.
- `.github/CODEOWNERS`: contracts, i18n, the Prisma schema, authorization and CI need an owner's
  review.
- release-please turns merged commits into the version and changelog; see
  `docs/agents/mobile-release.md`.

## Dependencies

Renovate (`renovate.json`, shared) opens PRs before 6am Monday (Asia/Ho_Chi_Minh), only for
releases at least 3 days old. Apps pin exact versions, `packages/**` keep ranges. Tooling, Sentry,
TanStack, i18next, Actions and mise tools are grouped; dev-tool patch/minor updates automerge. Expo
packages and React are left to `npx expo install --fix`; TypeScript majors land by hand.
Shared versions live in the catalog in `pnpm-workspace.yaml`. Expo-managed versions are upgraded
with `npx expo install --fix`, never by hand.

## Security (`.github/workflows/security.yml`)

Runs on every PR, on `main` and weekly:

- **gitleaks**: secrets in the git history (also blocks staged secrets in pre-commit). A leaked secret is rotated first, then removed;
  deleting the commit does not un-leak it.
- **osv-scanner**: known vulnerabilities in `pnpm-lock.yaml`. Fix with
  `pnpm audit --fix update` (re-resolves within ranges), then upgrade the parent package. Only
  when no fix exists, add an entry to `osv-scanner.toml` with a `reason` and an `ignoreUntil`
  date (at most 3 months); never ignore without both.
- **CodeQL** (`security-extended`): injection, path traversal, unsafe regex and similar in our
  own code. Treat a finding like a failing test.
- **audit**: `pnpm run audit` (high and critical advisories in production dependencies).
