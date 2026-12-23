'use client';

import { useTheme } from 'next-themes';
import { useTranslation } from 'react-i18next';

import { useChangeLocale, usePreferencesStore } from '@repo/client';
import { locales } from '@repo/contracts';
import { isLocale } from '@repo/i18n';

import {
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';

const THEMES = ['system', 'light', 'dark'] as const;

/** Language + theme radio groups, rendered inside any DropdownMenuContent. */
export function PreferencesMenuItems() {
  const { t } = useTranslation();
  const locale = usePreferencesStore((s) => s.locale);
  const changeLocale = useChangeLocale();
  const { theme = 'system', setTheme } = useTheme();

  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuLabel>{t('settings.language')}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(next) => isLocale(next) && changeLocale(next)}
        >
          {locales.map((value) => (
            <DropdownMenuRadioItem key={value} value={value}>
              {t(`languages.${value}`)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuGroup>
      <DropdownMenuGroup>
        <DropdownMenuLabel>{t('settings.theme')}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
          {THEMES.map((value) => (
            <DropdownMenuRadioItem key={value} value={value}>
              {t(`settings.themes.${value}`)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuGroup>
    </>
  );
}
