import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type Redis from 'ioredis';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { contract } from '@repo/contracts';

import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import { REDIS } from '../src/infra/redis/redis.module';

const FORBIDDEN = 403;
const NOT_FOUND = 404;

interface Owner {
  token: string;
  http: () => request.Agent;
}

async function makeFile({ http, token }: Owner): Promise<string> {
  const res = await http()
    .post('/files')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'a.txt', contentType: 'text/plain', size: 1 });
  return res.body.id;
}

/**
 * How to make the record each kind of route id points at, as its owner. A route with an id that
 * has no entry here fails the suite, so a new resource cannot ship without this check.
 */
const FIXTURES: Record<string, (owner: Owner) => Promise<string>> = {
  '/tasks/:id': async ({ http, token }) => {
    const res = await http()
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'mine' });
    return res.body.id;
  },
  '/files/:id': makeFile,
  '/files/:id/confirm': makeFile,
  '/files/:id/download': makeFile,
  '/auth/sessions/:id': async ({ http, token }) => {
    const res = await http().get('/auth/sessions').set('Authorization', `Bearer ${token}`);
    return res.body.items[0].id;
  },
};

const routes = Object.values(contract)
  .flatMap((group) => Object.values(group))
  .filter((route) => route.path.includes('/:') && route.auth !== false);

describe('record access (e2e)', () => {
  let app: NestExpressApplication;
  const http = () => request(app.getHttpServer());

  async function signUp(name: string): Promise<string> {
    const email = `${name}-${crypto.randomUUID()}@example.com`;
    const res = await http()
      .post('/auth/register')
      .send({ name, email, password: 'secret123' })
      .expect(201);
    return res.body.tokens.accessToken;
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.listen(0);
    const redis = app.get<Redis>(REDIS);
    const throttled = await redis.keys('throttle:*');
    if (throttled.length > 0) await redis.del(...throttled);
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(routes.map((route) => [`${route.method} ${route.path}`, route] as const))(
    "refuses %s on another user's record",
    async (_name, route) => {
      const make = FIXTURES[route.path];
      if (!make) throw new Error(`Add a fixture for ${route.path} to FIXTURES`);
      const id = await make({ http, token: await signUp('owner') });
      const stranger = await signUp('stranger');
      const method = route.method.toLowerCase() as 'get';
      const agent = http();
      const res = await agent[method](route.path.replace(':id', id))
        .set('Authorization', `Bearer ${stranger}`)
        .send({});
      expect([FORBIDDEN, NOT_FOUND]).toContain(res.status);
    },
  );
});
