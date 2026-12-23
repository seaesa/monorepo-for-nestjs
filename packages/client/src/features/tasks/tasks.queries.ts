import {
  infiniteQueryOptions,
  keepPreviousData,
  queryOptions,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import { useDebounce } from 'ahooks';

import {
  contract,
  limits,
  type CreateTaskInput,
  type ListTasksQuery,
  type RouteResponse,
  type TaskChangedEvent,
  type TaskStatus,
  type UpdateTaskInput,
} from '@repo/contracts';

import { useSocketEvent } from '#/hooks/use-socket-event';
import { request } from '#/http/client';

/** How long a search box waits after the last keystroke before asking the API. */
const SEARCH_DEBOUNCE_MS = 300;

export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  feed: (query: ListTasksQuery) => [...taskKeys.lists(), query] as const,
  stats: () => [...taskKeys.all, 'stats'] as const,
  detail: (id: string) => [...taskKeys.all, 'detail', id] as const,
};

export const taskQuery = (id: string) =>
  queryOptions({
    queryKey: taskKeys.detail(id),
    queryFn: () => request(contract.tasks.get, { params: { id } }),
  });

const taskFeedQuery = (query: ListTasksQuery) =>
  infiniteQueryOptions({
    queryKey: taskKeys.feed(query),
    queryFn: ({ pageParam }) =>
      request(contract.tasks.list, { query: { ...query, page: pageParam } }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
    placeholderData: keepPreviousData,
  });

/** Everything that decides what a task list shows. Web keeps it in the URL, mobile in state. */
export interface TaskListState {
  status?: TaskStatus;
  search: string;
}

/** The API filters for `state`; a search waits for a pause in typing before it queries. */
function useTaskFilters({ status, search }: TaskListState): ListTasksQuery {
  const q = useDebounce(search, { wait: SEARCH_DEBOUNCE_MS }).trim().slice(0, limits.search.max);
  return { status, q: q || undefined };
}

/** Tasks as one growing list, for infinite scroll. */
export function useTaskFeed(state: TaskListState) {
  const query = useInfiniteQuery(taskFeedQuery(useTaskFilters(state)));
  return { query, tasks: query.data?.pages.flatMap((page) => page.items) ?? [] };
}

/** Totals and the last two weeks, counted in the device's days. */
export const useTaskStats = () =>
  useQuery({
    queryKey: taskKeys.stats(),
    queryFn: () =>
      request(contract.tasks.stats, { query: { utcOffset: -new Date().getTimezoneOffset() } }),
  });

export const useTaskQuery = (id: string) => useQuery(taskQuery(id));

/** What a changed task makes stale: every list and the figures. */
const refreshTasks = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: taskKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: taskKeys.stats() }),
  ]);

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { silent: true },
    mutationFn: (body: CreateTaskInput) => request(contract.tasks.create, { body }),
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(task.id), task);
      return refreshTasks(queryClient);
    },
  });
}

type TaskFeed = InfiniteData<RouteResponse<typeof contract.tasks.list>>;

const withStatus = (feed: TaskFeed | undefined, id: string, status: TaskStatus) =>
  feed && {
    ...feed,
    pages: feed.pages.map((page) => ({
      ...page,
      items: page.items.map((task) => (task.id === id ? { ...task, status } : task)),
    })),
  };

/** Updates a task. A new status shows in the lists at once and goes back if the server refuses. */
export function useUpdateTaskMutation(id: string) {
  const queryClient = useQueryClient();
  const lists = { queryKey: taskKeys.lists() };
  return useMutation({
    mutationFn: (body: UpdateTaskInput) => request(contract.tasks.update, { params: { id }, body }),
    onMutate: async ({ status }) => {
      if (!status) return [];
      await queryClient.cancelQueries(lists);
      const previous = queryClient.getQueriesData<TaskFeed>(lists);
      queryClient.setQueriesData<TaskFeed>(lists, (feed) => withStatus(feed, id, status));
      return previous;
    },
    onError: (_error, _body, previous) => {
      for (const [key, feed] of previous ?? []) queryClient.setQueryData(key, feed);
    },
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(id), task);
      return refreshTasks(queryClient);
    },
  });
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => request(contract.tasks.remove, { params: { id } }),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: taskKeys.detail(id) });
      return refreshTasks(queryClient);
    },
  });
}

/** Keeps the cache in step with changes made from the user's other devices. Mount once. */
export function useTasksRealtime(): void {
  const queryClient = useQueryClient();
  useSocketEvent('task.changed', (event: TaskChangedEvent) => {
    if (event.type === 'upserted') {
      queryClient.setQueryData(taskKeys.detail(event.task.id), event.task);
    } else {
      queryClient.removeQueries({ queryKey: taskKeys.detail(event.id) });
    }
    void refreshTasks(queryClient);
  });
}
