import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { contract, ErrorCode } from '@repo/contracts';

import { restoreSession } from '../session/session';
import { useAuthStore } from '../stores/auth-store';

import { configureClient, request } from './client';

/** What the API answers per path: a status with an error code, or `down` when it is unreachable. */
type Answer = { status: number; code: ErrorCode } | 'down';
const answers = new Map<string, Answer>();

const EXPIRED = { status: 401, code: ErrorCode.AUTH_TOKEN_EXPIRED };
const INVALID = { status: 401, code: ErrorCode.AUTH_TOKEN_INVALID };
const BROKEN = { status: 503, code: ErrorCode.SERVICE_UNAVAILABLE };
const user = { id: 'u1', name: 'An' } as never;

const server = vi.fn((config: InternalAxiosRequestConfig) => {
  const answer = answers.get(config.url ?? '');
  if (answer === undefined) throw new Error(`no answer for ${config.url}`);
  if (answer === 'down') return Promise.reject(new AxiosError('down', 'ERR_NETWORK', config));
  const { status, code } = answer;
  const data = { statusCode: status, code, message: code };
  const response = { status, data, statusText: '', headers: {}, config };
  return Promise.reject(new AxiosError(code, undefined, config, null, response));
});

beforeEach(() => {
  answers.clear();
  axios.defaults.adapter = server;
  configureClient({ apiUrl: 'http://api', auth: { mode: 'cookie' } });
  useAuthStore.setState({ status: 'unknown', user: null });
});

describe('restoreSession', () => {
  it.each([
    ['nobody is signed in', INVALID, INVALID, 'signedOut'],
    ['the session is over', EXPIRED, INVALID, 'signedOut'],
    ['the server is down', 'down', 'down', 'unreachable'],
    ['the server breaks while renewing', EXPIRED, BROKEN, 'unreachable'],
  ] as const)('when %s', async (_case, me, refresh, status) => {
    answers.set(contract.auth.me.path, me).set(contract.auth.refresh.path, refresh);

    await restoreSession();

    expect(useAuthStore.getState().status).toBe(status);
  });
});

describe('a request whose token expired', () => {
  const ask = () => request(contract.auth.sessions);

  beforeEach(() => {
    useAuthStore.setState({ status: 'signedIn', user });
    answers.set(contract.auth.sessions.path, EXPIRED);
  });

  it('keeps the user signed in while the server cannot renew it', async () => {
    answers.set(contract.auth.refresh.path, 'down');

    await expect(ask()).rejects.toMatchObject({ code: ErrorCode.NETWORK_ERROR });

    expect(useAuthStore.getState().status).toBe('signedIn');
  });

  it('signs out when the server refuses to renew it', async () => {
    answers.set(contract.auth.refresh.path, INVALID);

    await expect(ask()).rejects.toMatchObject({ code: ErrorCode.AUTH_TOKEN_EXPIRED });

    expect(useAuthStore.getState().status).toBe('signedOut');
  });
});
