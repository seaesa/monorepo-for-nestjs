import { describe, expect, it } from 'vitest';

import { limits } from '../limits';

import { createFileSchema } from './files';

const file = { name: 'a.pdf', contentType: 'application/pdf', size: limits.file.bytes };

describe('createFileSchema', () => {
  it('accepts a file at the size limit', () => {
    expect(createFileSchema.safeParse(file).success).toBe(true);
  });

  it.each([
    ['HTML, which could run in a browser', { contentType: 'text/html' }],
    ['SVG, which could run in a browser', { contentType: 'image/svg+xml' }],
    ['a file over the limit', { size: limits.file.bytes + 1 }],
    ['an empty file', { size: 0 }],
  ])('refuses %s', (_name, change) => {
    expect(createFileSchema.safeParse({ ...file, ...change }).success).toBe(false);
  });
});
