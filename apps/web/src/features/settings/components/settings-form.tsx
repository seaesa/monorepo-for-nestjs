'use client';

import { useTheme } from 'next-themes';
import { useTranslation } from 'react-i18next';

import { useChangeLocale, usePreferencesStore } from '@repo/client';
import { locales, type Locale } from '@repo/contracts';

import { PageBody, PageHeader } from '@/components/design-system/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const themes = ['system', 'light', 'dark'] as const;

export function SettingsForm() {
  const { t } = useTranslation();
  const locale = usePreferencesStore((s) => s.locale);
  const changeLocale = useChangeLocale();
  const { theme = 'system', setTheme } = useTheme();

  const languageItems = locales.map((value) => ({ value, label: t(`languages.${value}`) }));
  const themeItems = themes.map((value) => ({ value, label: t(`settings.themes.${value}`) }));

  return (
    <>
      <PageHeader title={t('settings.title')} />
      <PageBody>
        <Card>
          <CardContent>
            {' '}
            <FieldGroup className="max-w-sm">
              <Field>
                <FieldLabel>{t('settings.language')}</FieldLabel>
                <Select
                  items={languageItems}
                  value={locale}
                  onValueChange={(next: Locale | null) => next && changeLocale(next)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languageItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>{t('settings.theme')}</FieldLabel>
                <Select
                  items={themeItems}
                  value={theme}
                  onValueChange={(next) => next && setTheme(next)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {themeItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>
      </PageBody>
    </>
  );
}
