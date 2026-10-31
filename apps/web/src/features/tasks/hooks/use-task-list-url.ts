import { parseAsString, parseAsStringLiteral } from 'nuqs';

import { taskStatuses } from '@repo/contracts';

import { useListUrl } from '@/hooks/use-list-url';

const PARSERS = {
  q: parseAsString.withDefault(''),
  status: parseAsStringLiteral(taskStatuses),
};

/** The task list's search, filter and page, kept in the URL. */
export function useTaskListUrl() {
  const { state, update, page, setPage } = useListUrl(PARSERS);
  return { list: { search: state.q, status: state.status ?? undefined, page }, update, setPage };
}
