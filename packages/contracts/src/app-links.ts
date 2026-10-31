/**
 * Paths the API sends to people (email links, push taps) and the apps open. The API cannot see
 * the apps' route maps, so these live here: rename the page and this entry together.
 * `apps/api/src/modules/mail/mail.processor.spec.ts` checks each web path against apps/web/src/app.
 */
export const appLinks = {
  web: {
    resetPassword: () => '/reset-password' as const,
    verifyEmail: () => '/verify-email' as const,
  },
  mobile: {
    task: (id: string) => `/tasks/${id}` as const,
  },
};
