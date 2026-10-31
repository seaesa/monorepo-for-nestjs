import { parseAsInteger, useQueryStates, type ParserMap } from 'nuqs';

const PAGING = { page: parseAsInteger.withDefault(1) };

/** A list's filters and page, kept in the URL so back, reload and a shared link reopen it as it
 * was. Defaults stay out of the URL; changing a filter returns to page 1. The URL is replaced,
 * not pushed: a filter change is not a page to go back to. */
export function useListUrl<TParsers extends ParserMap>(parsers: TParsers) {
  const [state, setState] = useQueryStates(parsers, { history: 'replace' });
  const [{ page }, setPaging] = useQueryStates(PAGING, { history: 'replace' });
  // nuqs writes both changes to the URL at once.
  const update = (patch: Parameters<typeof setState>[0]) => {
    void setState(patch);
    void setPaging({ page: null });
  };
  return {
    state,
    update,
    page: Math.max(1, page),
    setPage: (next: number) => void setPaging({ page: next }),
  };
}
