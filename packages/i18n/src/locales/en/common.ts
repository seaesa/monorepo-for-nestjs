export const common = {
  actions: {
    retry: 'Try again',
    delete: 'Delete',
    create: 'Create',
  },
  table: {
    columns: 'Columns',
    actions: 'Actions',
    showColumns: 'Show columns',
    expand: 'Expand row',
    collapse: 'Collapse row',
  },
  list: { previousPage: 'Previous page', nextPage: 'Next page', page: 'Page {{page}} of {{last}}' },
  account: 'Account',
  settings: {
    title: 'Settings',
    language: 'Language',
    theme: 'Theme',
    themes: { system: 'System', light: 'Light', dark: 'Dark' },
  },
  languages: { en: 'English', vi: 'Tiếng Việt' },
} as const;
