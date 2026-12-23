export const common = {
  actions: {
    retry: 'Try again',
    delete: 'Delete',
    create: 'Create',
    cancel: 'Cancel',
  },
  loading: 'Loading…',
  error: {
    title: 'Something went wrong',
    description: 'Try again. If it keeps failing, come back later.',
  },
  notFound: {
    title: 'Page not found',
    description: 'The page you are looking for does not exist or was moved.',
    home: 'Back to home',
  },
  table: {
    columns: 'Columns',
    actions: 'Actions',
    showColumns: 'Show columns',
    expand: 'Expand row',
    collapse: 'Collapse row',
  },
  account: 'Account',
  settings: {
    title: 'Settings',
    language: 'Language',
    theme: 'Theme',
    themes: { system: 'System', light: 'Light', dark: 'Dark' },
  },
  languages: { en: 'English', vi: 'Tiếng Việt' },
} as const;
