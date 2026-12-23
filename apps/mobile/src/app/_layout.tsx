import { PortalHost } from '@rn-primitives/portal';
import * as Sentry from '@sentry/react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import '@/global.css';
import { SessionBoundary } from '@/features/auth/components/session-boundary';
import { useAppFonts } from '@/hooks/use-app-fonts';
import { useAppReady } from '@/hooks/use-app-ready';
import { initSentry } from '@/lib/sentry';
import { AppProviders } from '@/providers/app-providers';

export { ErrorBoundary } from 'expo-router';

initSentry();
void SplashScreen.preventAutoHideAsync();

function RootLayout() {
  const fontsReady = useAppFonts();
  const appReady = useAppReady();
  const ready = fontsReady && appReady;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    // oxlint-disable-next-line shadcn/no-inline-styles -- a third-party root Uniwind does not wrap, so className would be dropped
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProviders>
          <StatusBar style="auto" />
          <SessionBoundary>
            <Stack screenOptions={{ headerShown: false }} />
          </SessionBoundary>
          <PortalHost />
        </AppProviders>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default Sentry.wrap(RootLayout);
