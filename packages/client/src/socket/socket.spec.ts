import { beforeEach, describe, expect, it, vi } from 'vitest';

import { request } from '../http/client';

import { reconnectAfterServerClose } from './socket';

vi.mock('../http/client', () => ({ request: vi.fn(), getClientConfig: vi.fn() }));

describe('reconnectAfterServerClose', () => {
  const socket = { connect: vi.fn() };

  beforeEach(() => vi.clearAllMocks());

  it('refreshes the session, then reconnects, when the server closed the socket', async () => {
    vi.mocked(request).mockResolvedValue({});
    await reconnectAfterServerClose(socket, 'io server disconnect');
    expect(request).toHaveBeenCalledOnce();
    expect(socket.connect).toHaveBeenCalledOnce();
  });

  it('stays closed when the session could not be refreshed', async () => {
    vi.mocked(request).mockRejectedValue(new Error('expired'));
    await reconnectAfterServerClose(socket, 'io server disconnect');
    expect(socket.connect).not.toHaveBeenCalled();
  });

  it('leaves other disconnects to socket.io', async () => {
    await reconnectAfterServerClose(socket, 'transport close');
    expect(request).not.toHaveBeenCalled();
    expect(socket.connect).not.toHaveBeenCalled();
  });
});
