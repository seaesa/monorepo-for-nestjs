import { MutationCache, QueryClient } from '@tanstack/react-query';

import { ErrorCode } from '@repo/contracts';
import { translateError } from '@repo/i18n';

import { ApiError } from '../http/api-error';
import { getAppT } from '../i18n/i18n';

export interface QueryClientOptions {
  /** Shows a failed action (web: toast, mobile: alert), already translated. Failed loads are not
   * reported: the screen itself shows them, with a retry. */
  onError?: (message: string) => void;
}

/** Lists refetch on focus at most this often; realtime events keep them fresh in between. */
const STALE_TIME_MS = 30_000;
const MAX_RETRIES = 2;

const NO_RETRY = new Set<ErrorCode>([
  ErrorCode.UNAUTHORIZED,
  ErrorCode.FORBIDDEN,
  ErrorCode.NOT_FOUND,
  ErrorCode.VALIDATION_FAILED,
  ErrorCode.AUTH_TOKEN_INVALID,
  ErrorCode.AUTH_EMAIL_NOT_VERIFIED,
  ErrorCode.AUTH_RESET_TOKEN_INVALID,
  ErrorCode.AUTH_VERIFICATION_TOKEN_INVALID,
  ErrorCode.AUTH_SESSION_NOT_FOUND,
]);

export function createQueryClient({ onError }: QueryClientOptions = {}): QueryClient {
  return new QueryClient({
    mutationCache: new MutationCache({
      onError: (error, _variables, _onMutateResult, mutation) => {
        if (!mutation.meta?.silent) onError?.(translateError(getAppT(), error));
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME_MS,
        retry: (count, error) =>
          !(error instanceof ApiError && NO_RETRY.has(error.code)) && count < MAX_RETRIES,
      },
      mutations: { retry: false },
    },
  });
}

declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError;
    /** `silent`: the caller shows the error itself (a form, on its fields) or it does not matter. */
    mutationMeta: { silent?: boolean };
  }
}
