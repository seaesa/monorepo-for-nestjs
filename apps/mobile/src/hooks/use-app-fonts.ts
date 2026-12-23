import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
} from '@expo-google-fonts/be-vietnam-pro';
import { useFonts } from 'expo-font';

import { fonts } from '@repo/theme';

/**
 * Registers every Be Vietnam Pro weight under one family name (`fonts.sans` from @repo/theme),
 * so `font-sans` + `font-medium`/`font-semibold`/`font-bold` pick the right face.
 */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts([
    {
      fontFamily: fonts.sans,
      fontDefinitions: [
        { path: BeVietnamPro_400Regular, weight: 400, style: 'normal' },
        { path: BeVietnamPro_500Medium, weight: 500, style: 'normal' },
        { path: BeVietnamPro_600SemiBold, weight: 600, style: 'normal' },
        { path: BeVietnamPro_700Bold, weight: 700, style: 'normal' },
      ],
    },
  ]);
  // Render with system fonts rather than a blank screen if loading fails.
  return loaded || error !== null;
}
