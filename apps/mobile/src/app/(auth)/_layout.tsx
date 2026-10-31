import { Redirect, Stack } from 'expo-router';

import { useIsAuthenticated } from '@repo/client';

import { routes } from '@/lib/routes';

export default function AuthLayout() {
  if (useIsAuthenticated()) return <Redirect href={routes.home()} />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
