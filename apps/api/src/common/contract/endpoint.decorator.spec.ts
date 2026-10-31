import { describe, expect, it } from 'vitest';

import { nulPath } from './endpoint.decorator';

describe('nulPath', () => {
  it('finds the first string holding U+0000, however deep', () => {
    expect(nulPath({ title: 'ok', tags: ['a', 'b\u0000'] })).toEqual(['tags', '1']);
    expect(nulPath('\u0000')).toEqual([]);
  });

  it('passes clean values of any shape', () => {
    expect(
      nulPath({ title: 'ok', count: 1, done: null, nested: { list: [true] } }),
    ).toBeUndefined();
    expect(nulPath(null)).toBeUndefined();
  });
});
