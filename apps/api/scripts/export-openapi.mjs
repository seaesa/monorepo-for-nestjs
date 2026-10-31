// Writes openapi.json from the contract (the same document /openapi.json serves).
// The file is committed: CI fails when it is stale, and oasdiff compares it with the base
// branch so a PR cannot silently break clients (old mobile builds keep calling the API).
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { buildOpenApiDocument } = require('../dist/infra/openapi/openapi.document.js');

// A fixed version keeps the file stable between releases; the server reports the real one.
const document = buildOpenApiDocument({ title: 'API', version: '0.0.0' });
writeFileSync(
  new URL('../openapi.json', import.meta.url),
  `${JSON.stringify(document, null, 2)}\n`,
);
