import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import { defaultLocale, type Locale } from '@repo/contracts';

export type ThemePreference = 'system' | 'light' | 'dark';

interface PreferencesState {
  locale: Locale;
  theme: ThemePreference;
  /** Per table id, the columns the user turned on (`true`) or off (`false`). */
  columnVisibility: Record<string, Record<string, boolean>>;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: ThemePreference) => void;
  setColumnVisibility: (tableId: string, visibility: Record<string, boolean>) => void;
}

let platformStorage: StateStorage | undefined;

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      locale: defaultLocale,
      theme: 'system',
      columnVisibility: {},
      setLocale: (locale) => set({ locale }),
      setTheme: (theme) => set({ theme }),
      setColumnVisibility: (tableId, visibility) =>
        set((state) => ({
          columnVisibility: { ...state.columnVisibility, [tableId]: visibility },
        })),
    }),
    {
      name: 'preferences',
      skipHydration: true,
      storage: createJSONStorage(() => ({
        getItem: (name) => platformStorage?.getItem(name) ?? null,
        setItem: (name, value) => platformStorage?.setItem(name, value),
        removeItem: (name) => platformStorage?.removeItem(name),
      })),
      partialize: ({ locale, theme, columnVisibility }) => ({ locale, theme, columnVisibility }),
    },
  ),
);

/**
 * Loads saved preferences. `initial` wins over what is stored when the platform already knows
 * the answer (web: the locale cookie the server rendered with).
 */
export async function loadPreferences(
  storage: StateStorage,
  initial: Partial<Pick<PreferencesState, 'locale' | 'theme'>> = {},
): Promise<void> {
  platformStorage = storage;
  await usePreferencesStore.persist.rehydrate();
  usePreferencesStore.setState(initial);
}
