import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { contract, type RouteDef } from '@repo/contracts';

import { ROUTE_METADATA } from './common/contract/endpoint.decorator';

interface Controller {
  prototype: Record<string, unknown>;
}

/** Every controller under modules/, loaded from disk so a new module is checked without edits here. */
async function loadControllers(): Promise<Controller[]> {
  const modulesDir = join(__dirname, 'modules');
  const files = readdirSync(modulesDir, { recursive: true, encoding: 'utf8' }).filter((file) =>
    file.endsWith('.controller.ts'),
  );
  const loaded = await Promise.all(
    files.map(async (file): Promise<Record<string, unknown>> => import(join(modulesDir, file))),
  );
  return loaded.flatMap(
    (exports) =>
      Object.values(exports).filter((value) => typeof value === 'function') as Controller[],
  );
}

function boundRoutes(controllers: Controller[]): unknown[] {
  return controllers.flatMap(({ prototype }) =>
    Object.getOwnPropertyNames(prototype)
      .map((name): unknown => Reflect.getMetadata(ROUTE_METADATA, prototype[name] ?? {}))
      .filter((route) => route !== undefined),
  );
}

describe('API implements the contract', () => {
  const routes = Object.entries(contract).flatMap(([group, groupRoutes]) =>
    Object.entries(groupRoutes).map(([name, route]): [string, RouteDef] => [
      `${group}.${name}`,
      route,
    ]),
  );

  it('binds every contract route to exactly one @Endpoint handler', async () => {
    const bound = boundRoutes(await loadControllers());
    const coverage = routes.map(([name, route]) => [name, bound.filter((r) => r === route).length]);
    expect(coverage.filter(([, count]) => count !== 1)).toEqual([]);
  });

  it('binds only routes that exist in the contract', async () => {
    const known = new Set<unknown>(routes.map(([, route]) => route));
    const bound = boundRoutes(await loadControllers());
    expect(bound.filter((route) => !known.has(route))).toEqual([]);
  });
});
