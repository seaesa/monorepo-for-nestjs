import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { contract } from '@repo/contracts';

import { request } from '#/http/client';

import { uploadFile } from './files.queries';

vi.mock('#/http/client', () => ({ request: vi.fn() }));

const file = { name: 'a.txt', contentType: 'text/plain' } as const;
const headers = { 'Content-Type': 'text/plain', 'If-None-Match': '*' };
const fetchMock = vi.fn<() => Promise<Response>>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.mocked(request).mockResolvedValue({ id: 'f1', uploadUrl: 'https://store/f1', headers });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

describe('uploadFile', () => {
  it('sends the bytes with exactly the signed headers, then confirms', async () => {
    fetchMock.mockResolvedValue(new Response());

    await uploadFile({ ...file, source: new Blob(['hello']) });

    expect(request).toHaveBeenNthCalledWith(1, contract.files.create, {
      body: { ...file, size: 5 },
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://store/f1',
      expect.objectContaining({ method: 'PUT', headers }),
    );
    expect(request).toHaveBeenLastCalledWith(contract.files.confirm, { params: { id: 'f1' } });
  });

  it('reads a local file uri before asking for the link', async () => {
    fetchMock.mockResolvedValueOnce(new Response('hello!')).mockResolvedValue(new Response());

    await uploadFile({ ...file, source: 'file:///a.txt' });

    expect(request).toHaveBeenNthCalledWith(1, contract.files.create, {
      body: { ...file, size: 6 },
    });
  });

  it('does not confirm an upload the store refused', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 403 }));

    await expect(uploadFile({ ...file, source: new Blob(['hello']) })).rejects.toThrow('403');
    expect(request).toHaveBeenCalledTimes(1);
  });
});
