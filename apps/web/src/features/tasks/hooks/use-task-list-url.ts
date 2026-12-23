import { parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';

import { taskStatuses } from '@repo/contracts';

const PARSERS = {
  q: parseAsString.withDefault(''),
  status: parseAsStringLiteral(taskStatuses),
};

/** The task list's search and filter, kept in the URL so back, reload and a shared link reopen the
 * list as it was. Defaults stay out of the URL, which is replaced, not pushed: a filter change is
 * not a page to go back to. */
export function useTaskListUrl() {
  const [state, setState] = useQueryStates(PARSERS, { history: 'replace' });
  return {
    list: { search: state.q, status: state.status ?? undefined },
    update: (patch: Parameters<typeof setState>[0]) => void setState(patch),
  };
}
