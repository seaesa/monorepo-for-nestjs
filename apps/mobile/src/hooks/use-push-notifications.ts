import * as Notifications from 'expo-notifications';
import { type Href, router } from 'expo-router';
import { useEffect } from 'react';

import { useIsAuthenticated } from '@repo/client';
import { appLinks } from '@repo/contracts';

import { registerForPush } from '@/device/notifications/push-token';
import { routes } from '@/lib/routes';

Notifications.setNotificationHandler({
  handleNotification: () =>
    Promise.resolve({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
});

const TASK_LINK = appLinks.mobile.task('');

/** The screen a push link opens: only links the API builds with `appLinks.mobile`. */
function screenFor(url: unknown): Href | undefined {
  if (typeof url !== 'string' || !url.startsWith(TASK_LINK)) return undefined;
  const id = url.slice(TASK_LINK.length);
  return id && !id.includes('/') ? routes.task(id) : undefined;
}

/** Pushes carry `data.url` (an app path); tapping one opens it. */
function openFrom(response: Notifications.NotificationResponse | null): void {
  const screen = screenFor(response?.notification.request.content.data?.url);
  if (screen) router.push(screen);
}

/** Registers for push while signed in and routes notification taps. Mount once, inside the router. */
export function usePushNotifications(): void {
  const signedIn = useIsAuthenticated();

  useEffect(() => {
    if (signedIn) void registerForPush();
  }, [signedIn]);

  useEffect(() => {
    openFrom(Notifications.getLastNotificationResponse());
    const subscription = Notifications.addNotificationResponseReceivedListener(openFrom);
    return () => subscription.remove();
  }, []);
}
