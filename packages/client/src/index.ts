// http
export { ApiError, toApiError } from './http/api-error';
export { configureClient, getHttp, request, type AuthMode, type ClientConfig } from './http/client';
// session
export { useAuthStore, useIsAuthenticated, type AuthStatus } from './stores/auth-store';
export { endSession, restoreSession, startSession } from './session/session';
export type { StateStorage } from 'zustand/middleware';
// preferences + i18n
export {
  loadPreferences,
  usePreferencesStore,
  type ThemePreference,
} from './stores/preferences-store';
export { createAppI18n } from './i18n/i18n';
// react-query
export { createQueryClient, type QueryClientOptions } from './query/query-client';
// forms
export { setServerErrors } from './form/set-server-errors';
export { useZodForm } from './hooks/use-zod-form';
// realtime
export { getSocket, type AppSocket } from './socket/socket';
export { useRealtimeConnection } from './hooks/use-realtime-connection';
export { useSocketEvent } from './hooks/use-socket-event';
// dates
export {
  formatDate,
  formatDateTime,
  fromLocalDateTimeInput,
  fromNow,
  formatWeekday,
  toLocalDateTimeInput,
} from './date/date';

// figures
export { percentOf, weeklyTrend } from './stats/stats';
// geo
export { formatCoordinates } from './geo/geo';
// features
export * from './features/auth/auth.forms';
export * from './features/auth/auth.queries';
export * from './features/files/files.queries';
export * from './features/tasks/tasks.queries';
export * from './features/devices/devices.api';
