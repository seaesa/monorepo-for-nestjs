const { existsSync, readdirSync } = require('node:fs');

/**
 * Which API modules each module may use. A new edge is a reviewed change; edges point one way only:
 * a module that needs to talk back emits a job or takes a callback.
 */
const MODULE_DEPS = {
  auth: ['devices', 'mail', 'users'],
  devices: [],
  files: [],
  health: [],
  mail: [],
  tasks: ['users'],
  users: [],
};

const API_MODULES = `${__dirname}/apps/api/src/modules`;
const unlisted = readdirSync(API_MODULES).filter((name) => !(name in MODULE_DEPS));
if (unlisted.length > 0)
  throw new Error(`Add ${unlisted.join(', ')} to MODULE_DEPS in .dependency-cruiser.cjs`);

const moduleDeps = Object.entries(MODULE_DEPS).map(([name, allowed]) => ({
  name: `api-module-deps-${name}`,
  severity: 'error',
  comment: `${name} may only use: ${allowed.join(', ') || 'no other module'} (MODULE_DEPS).`,
  from: { path: `^apps/api/src/modules/${name}/` },
  to: {
    path: '^apps/api/src/modules/',
    pathNot: [name, ...allowed].map((module) => `^apps/api/src/modules/${module}/`),
  },
}));

// Rules for a module's published api/ folder; added once a module has one, so none is dead.
const hasApiFolder = readdirSync(API_MODULES).some((name) =>
  existsSync(`${API_MODULES}/${name}/api`),
);
const apiFolderRules = hasApiFolder
  ? [
      {
        name: 'api-module-api-is-the-bottom',
        comment:
          "A module's api/ folder is what it publishes to other modules: it never reaches up into the module's own features.",
        severity: 'error',
        from: { path: '^apps/api/src/modules/([^/]+)/api/' },
        to: {
          path: '^apps/api/src/modules/$1/',
          pathNot: ['^apps/api/src/modules/$1/api/', '\\.service\\.ts$'],
        },
      },
      {
        name: 'api-module-api-only-types-of-services',
        comment:
          'api/ functions get a service as an argument; importing its value would make them providers.',
        severity: 'error',
        from: { path: '^apps/api/src/modules/[^/]+/api/' },
        to: { path: '^apps/api/src/modules/.+\\.service\\.ts$', dependencyTypesNot: ['type-only'] },
      },
    ]
  : [];

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    ...moduleDeps,
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'apps-not-imported',
      comment: 'No package imports an app, and no app imports another app.',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^apps/' },
    },
    {
      name: 'apps-not-imported-cross-app',
      severity: 'error',
      from: { path: '^apps/([^/]+)/' },
      to: { path: '^apps/', pathNot: '^apps/$1/' },
    },
    {
      name: 'contracts-pure',
      comment: 'Contracts are shared by every runtime: only zod and themselves.',
      severity: 'error',
      from: { path: '^packages/contracts/src', pathNot: '\\.spec\\.ts$' },
      to: {
        pathNot: ['^packages/contracts/src', 'node_modules/zod/'],
      },
    },
    {
      name: 'client-platform-agnostic',
      comment: 'packages/client runs on web and mobile: no framework or platform imports.',
      severity: 'error',
      from: { path: '^packages/client/src' },
      to: {
        path: '(^|node_modules/)(next|react-native[^/]*|expo[^/]*|@expo/[^/]+|react-dom)(/|$)',
      },
    },
    {
      name: 'feature-isolation',
      comment:
        'Features never import each other. Shared code moves up: packages/client, components/, hooks/ or lib/.',
      severity: 'error',
      from: { path: '^(apps/web|apps/mobile/src|packages/client/src)/features/([^/]+)/' },
      to: {
        path: '^(apps/web|apps/mobile/src|packages/client/src)/features/([^/]+)/',
        pathNot: '^$1/features/$2/',
      },
    },
    {
      name: 'no-app-barrels',
      comment: 'No index.ts re-export files in web/mobile: import the file that owns the code.',
      severity: 'error',
      from: {},
      to: { path: '^(apps/web|apps/mobile/src)/.*index\\.tsx?$', pathNot: '^apps/mobile/src/app/' },
    },
    {
      name: 'api-module-isolation',
      comment:
        'A Nest module uses another module only through its *.module.ts (imports), *.service.ts (injection) and api/ (published functions).',
      severity: 'error',
      from: { path: '^apps/api/src/modules/([^/]+)/' },
      to: {
        path: '^apps/api/src/modules/[^/]+/',
        pathNot: [
          '^apps/api/src/modules/$1/',
          '\\.(module|service)\\.ts$',
          '^apps/api/src/modules/[^/]+/api/',
        ],
      },
    },
    ...apiFolderRules,
    {
      name: 'api-no-prisma-service-in-modules',
      comment:
        'Modules query through TransactionHost<PrismaTx>; PrismaService is infra (health check only).',
      severity: 'error',
      from: { path: '^apps/api/src/modules/', pathNot: '^apps/api/src/modules/health/' },
      to: { path: '^apps/api/src/infra/prisma/prisma\\.service\\.ts$' },
    },
    {
      name: 'api-controller-not-to-database',
      comment:
        'A controller maps a route to a service; database, cache and queue access live in the service (health probes excepted).',
      severity: 'error',
      from: {
        path: '^apps/api/src/modules/.+\\.controller\\.ts$',
        pathNot: '^apps/api/src/modules/health/',
      },
      to: {
        path: '^apps/api/src/(infra/(prisma|redis|queue)|generated)/',
        dependencyTypesNot: ['type-only'],
      },
    },
    {
      name: 'api-processors-in-worker-only',
      comment: 'BullMQ processors are registered only in WorkerModule, never in the HTTP app.',
      severity: 'error',
      from: {
        path: '^apps/api/src/',
        pathNot: ['^apps/api/src/worker\\.module\\.ts$', '\\.spec\\.ts$'],
      },
      to: { path: '\\.processor\\.ts$' },
    },
    {
      name: 'one-library-per-job',
      comment:
        'One library per concern (docs/agents/conventions.md#libraries): dates date-fns, utils es-toolkit, hooks ahooks, forms react-hook-form, validation zod, styling Tailwind/Uniwind, state zustand, server state react-query, http axios.',
      severity: 'error',
      from: {},
      to: {
        path: 'node_modules/(moment|moment-timezone|dayjs|luxon|lodash|lodash-es|lodash\\.[^/]+|underscore|ramda|radash|remeda|formik|react-final-form|yup|joi|superstruct|valibot|class-validator|class-transformer|styled-components|@emotion/[^/]+|nativewind|tamagui|react-use|usehooks-ts|@uidotdev/usehooks|swr|redux|@reduxjs/toolkit|jotai|mobx|recoil|valtio|node-fetch|got|ky|superagent|cross-fetch)/',
      },
    },
    {
      name: 'http-only-in-client',
      comment:
        'HTTP goes through request() in packages/client/src/http; apps call @repo/client hooks.',
      severity: 'error',
      from: { pathNot: '^packages/client/src/http/' },
      to: { path: 'node_modules/axios/' },
    },
    {
      name: 'server-state-only-in-client',
      comment:
        'Queries and mutations live in packages/client (*.queries.ts); apps only mount the provider.',
      severity: 'error',
      from: {
        path: '^apps/(web|mobile)/',
        pathNot: [
          '^apps/web/src/components/providers\\.tsx$',
          '^apps/mobile/src/providers/app-providers\\.tsx$',
        ],
      },
      to: { path: 'node_modules/@tanstack/react-query/' },
    },
    {
      name: 'schemas-only-in-contracts',
      comment: 'Apps validate with contract schemas; zod is imported directly only to declare env.',
      severity: 'error',
      from: {
        path: '^apps/(web|mobile)/',
        pathNot: ['/lib/env\\.ts$', '^apps/mobile/app\\.config\\.ts$'],
      },
      to: { path: 'node_modules/zod/' },
    },
    {
      name: 'not-to-dev-dep',
      severity: 'error',
      from: {
        path: '^(apps|packages)/[^/]+/(src|app|components|features|lib)/',
        // vitest-config is test tooling: it runs only inside vitest, where dev deps are installed.
        pathNot: ['\\.spec\\.tsx?$', '/test/', '/scripts/', '^packages/vitest-config/'],
      },
      // A peer is also listed in devDependencies so the package can be tested on its own.
      to: { dependencyTypes: ['npm-dev'], dependencyTypesNot: ['type-only', 'npm-peer'] },
    },
    {
      name: 'not-to-unresolvable',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
  ],
  options: {
    doNotFollow: { path: ['node_modules', '/dist/'] },
    exclude: {
      path: [
        '/dist/',
        '/\\.next/',
        '/\\.expo/',
        '/\\.turbo/',
        '/coverage/',
        '/generated/',
        'apps/api/prisma/migrations/',
        'apps/mobile/uniwind-types\\.d\\.ts$',
        'apps/web/next-env\\.d\\.ts$',
      ],
    },
    tsPreCompilationDeps: true,
    combinedDependencies: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types', 'react-native'],
      extensions: ['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.d.ts'],
      mainFields: ['module', 'main', 'types', 'typings'],
    },
  },
};
