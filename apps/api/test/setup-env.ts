import path from 'node:path';

// e2e tests run against the docker-compose infra (`pnpm infra:up`) using apps/api/.env.
try {
  process.loadEnvFile(path.join(import.meta.dirname, '..', '.env'));
} catch {
  // CI provides env vars directly.
}
process.env.LOG_LEVEL = 'error';
