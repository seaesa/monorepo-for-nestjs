import { beforeEach, describe, expect, it, vi } from 'vitest';

import { limits } from '@repo/contracts';

import * as queries from './tasks.queries';

const { pageQuery, feedQuery } = vi.hoisted(() => ({
  pageQuery: vi.fn<(options: { queryKey: unknown[] }) => unknown>(),
  feedQuery:
    vi.fn<
      (options: {
        queryKey: unknown[];
        getNextPageParam: (last: { meta: { page: number; totalPages: number } }) => unknown;
      }) => { data?: { pages: { items: unknown[] }[] } }
    >(),
}));

vi.mock('ahooks', () => ({ useDebounce: (value: string) => value }));
vi.mock('@tanstack/react-query', async (importActual) => ({
  ...(await importActual<object>()),
  useQuery: pageQuery,
  useInfiniteQuery: feedQuery,
}));

beforeEach(() => {
  feedQuery.mockReturnValue({});
});

describe('useTaskPage', () => {
  it.each([
    ['trims the search', '  phone ', 'phone'],
    ['drops an empty search', '   ', undefined],
    [
      'cuts a search the API would reject',
      'a'.repeat(limits.search.max + 1),
      'a'.repeat(limits.search.max),
    ],
  ])('%s', (_name, search, q) => {
    queries.useTaskPage({ search, status: 'TODO', page: 2 });

    expect(pageQuery.mock.lastCall?.[0].queryKey).toEqual(
      queries.taskKeys.list({ q, status: 'TODO', page: 2 }),
    );
  });
});

describe('useTaskFeed', () => {
  it('joins the pages it has loaded', () => {
    feedQuery.mockReturnValue({ data: { pages: [{ items: [1] }, { items: [2] }] } });

    expect(queries.useTaskFeed({ search: '' }).tasks).toEqual([1, 2]);
  });

  it('asks for the next page until the last one', () => {
    queries.useTaskFeed({ search: '' });
    const next = feedQuery.mock.lastCall?.[0].getNextPageParam;

    expect(next?.({ meta: { page: 1, totalPages: 2 } })).toBe(2);
    expect(next?.({ meta: { page: 2, totalPages: 2 } })).toBeUndefined();
  });
});
