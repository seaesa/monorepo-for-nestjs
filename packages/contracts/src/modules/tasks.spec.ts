import { describe, expect, it } from 'vitest';

import { limits } from '../limits';

import { listTasksQuerySchema } from './tasks';

describe('listTasksQuerySchema', () => {
  it('trims the search and fills in paging', () => {
    expect(listTasksQuerySchema.parse({ q: '  phone  ' })).toEqual({
      q: 'phone',
      page: 1,
      limit: limits.pageSize.default,
    });
  });

  it('rejects a search longer than the limit', () => {
    const q = 'a'.repeat(limits.search.max + 1);
    expect(listTasksQuerySchema.safeParse({ q }).success).toBe(false);
  });
});
