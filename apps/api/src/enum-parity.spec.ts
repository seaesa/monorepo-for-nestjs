import { describe, expect, it } from 'vitest';

import * as contracts from '@repo/contracts';

import * as databaseEnums from './generated/prisma/enums';

// Every Prisma enum `TaskStatus` has its wire list `taskStatuses` in @repo/contracts with the same
// values, so a value added to the database is added to the API, the web and the mobile app too.
const listName = (enumName: string) => {
  const camel = enumName.charAt(0).toLowerCase() + enumName.slice(1);
  return camel.endsWith('s') ? `${camel}es` : `${camel}s`;
};

describe('database enums match the contract', () => {
  const lists: Record<string, unknown> = contracts;
  it.each(Object.entries(databaseEnums))('%s', (name, values) => {
    const list = lists[listName(name)];
    expect(list).toBeInstanceOf(Array);
    const sorted = (items: readonly unknown[]) =>
      items.map(String).toSorted((a, b) => a.localeCompare(b));
    expect(sorted(Array.isArray(list) ? list : [])).toEqual(sorted(Object.values(values)));
  });
});
