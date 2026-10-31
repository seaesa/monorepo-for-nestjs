import { existsSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import { describe, expect, it } from 'vitest';

import { appLinks } from '@repo/contracts';

const WEB_APP = join(__dirname, '../../../../web/src/app');

/** Every page path of the web app, with route groups like `(auth)` left out. */
function webPages(dir = WEB_APP): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return webPages(path);
    if (entry.name !== 'page.tsx') return [];
    const segments = relative(WEB_APP, dir)
      .split(sep)
      .filter((segment) => segment !== '' && !segment.startsWith('('));
    return [`/${segments.join('/')}`];
  });
}

describe('mail links', () => {
  it.each(Object.entries(appLinks.web))('%s points to a web page', (_name, link) => {
    expect(existsSync(WEB_APP)).toBe(true);
    expect(webPages()).toContain(link());
  });
});
