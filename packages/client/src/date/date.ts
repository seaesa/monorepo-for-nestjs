import { format, formatDistanceToNow, type Locale as DateLocale, parseISO } from 'date-fns';
import { enUS, vi } from 'date-fns/locale';

import type { Locale } from '@repo/contracts';

import { usePreferencesStore } from '../stores/preferences-store';

const dateLocales: Record<Locale, DateLocale> = { en: enUS, vi };

const activeLocale = (): DateLocale => dateLocales[usePreferencesStore.getState().locale];

/** Formats follow the active locale (`usePreferencesStore().locale`): `Oct 30, 2026` / `30 thg 10, 2026`. */
export const formatDate = (value: string | Date): string =>
  format(value, 'PP', { locale: activeLocale() });

export const formatDateTime = (value: string | Date): string =>
  format(value, 'PPp', { locale: activeLocale() });

/** `Mon` / `Thứ 2` for a calendar day (`2026-10-30`), which is the same day in every time zone. */
export const formatWeekday = (day: string): string =>
  format(parseISO(day), 'EEE', { locale: activeLocale() });

/** `3 minutes ago`, in the active locale. */
export const fromNow = (value: string | Date): string =>
  formatDistanceToNow(value, { addSuffix: true, locale: activeLocale() });

/** `<input type="datetime-local">` speaks local wall time; the contract speaks ISO instants. */
export const toLocalDateTimeInput = (iso: string | null | undefined): string =>
  iso ? format(iso, "yyyy-MM-dd'T'HH:mm") : '';

export const fromLocalDateTimeInput = (value: string): string | null =>
  value ? new Date(value).toISOString() : null;
