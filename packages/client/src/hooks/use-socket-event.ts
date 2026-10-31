import { useEffect, useEffectEvent } from 'react';

import type { ServerToClientEvents } from '@repo/contracts';

import { getSocket } from '../socket/socket';

/** Subscribe to a server event for the component's lifetime. */
export function useSocketEvent<E extends keyof ServerToClientEvents>(
  event: E,
  handler: ServerToClientEvents[E],
): void {
  const onEvent = useEffectEvent((...args: unknown[]) =>
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the handler is typed per event by E; socket.io erases it
    (handler as (...a: unknown[]) => void)(...args),
  );

  useEffect(() => {
    const s = getSocket();
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- socket.io types listeners per event; the generic wrapper cannot satisfy them
    const listener = ((...args: unknown[]) => onEvent(...args)) as never;
    s.on(event, listener);
    return () => {
      s.off(event, listener);
    };
  }, [event]);
}
