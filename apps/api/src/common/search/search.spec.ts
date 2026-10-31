import { describe, expect, it } from 'vitest';

import { matchesEveryWord } from './search';

const words = (q?: string) => matchesEveryWord(q).map((filter) => filter.searchText.contains);

describe('matchesEveryWord', () => {
  it('folds case and accents, one filter per word', () => {
    expect(words('  Cà PHÊ  Đá ')).toEqual(['ca', 'phe', 'da']);
  });

  it('matches LIKE wildcards literally', () => {
    expect(words(String.raw`50% a_b c\d`)).toEqual([
      String.raw`50\%`,
      String.raw`a\_b`,
      String.raw`c\\d`,
    ]);
  });

  it.each([undefined, '', '   '])('adds no filter for %j', (q) => {
    expect(words(q)).toEqual([]);
  });
});
