import { Link } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';

import { fromNow, useTaskFeed, type TaskListState } from '@repo/client';
import { limits, type Task } from '@repo/contracts';

import { Text } from '@/components/design-system/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { routes } from '@/lib/routes';

import { TaskStatusPicker } from './task-status-picker';

function TaskRow({ task }: { task: Task }) {
  const { t } = useTranslation('tasks');
  return (
    <Link href={routes.task(task.id)} asChild>
      <Pressable className="gap-1 border-b border-border px-6 py-3 active:bg-accent">
        <Text tone={task.status === 'DONE' ? 'muted' : 'default'} struck={task.status === 'DONE'}>
          {task.title}
        </Text>
        <Text variant="meta" tone="muted">
          {t(`statuses.${task.status}`)}
          {task.dueAt ? ` · ${fromNow(task.dueAt)}` : ''}
        </Text>
      </Pressable>
    </Link>
  );
}

interface TaskListEmptyProps {
  isPending: boolean;
  isError: boolean;
  isFiltered: boolean;
  onRetry: () => void;
}

function TaskListEmpty({ isPending, isError, isFiltered, onRetry }: TaskListEmptyProps) {
  const { t } = useTranslation(['tasks', 'common']);
  if (isPending) return <ActivityIndicator className="p-6" />;
  if (isError) {
    return (
      <View className="items-center gap-3 p-6">
        <Text tone="muted">{t('loadError')}</Text>
        <Button variant="outline" onPress={onRetry}>
          <Text>{t('common:actions.retry')}</Text>
        </Button>
      </View>
    );
  }
  return (
    <Text tone="muted" className="m-6 self-center">
      {t(isFiltered ? 'noMatch.title' : 'empty.title')}
    </Text>
  );
}

export function TaskList() {
  const { t } = useTranslation('tasks');
  const [list, setList] = useState<TaskListState>({ search: '' });
  const { query, tasks } = useTaskFeed(list);

  return (
    <FlatList
      className="flex-1 bg-background"
      data={tasks}
      keyExtractor={(task) => task.id}
      renderItem={({ item }) => <TaskRow task={item} />}
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
      keyboardShouldPersistTaps="handled"
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
      }}
      ListHeaderComponent={
        <View className="gap-3 p-6 pb-3">
          <TaskStatusPicker
            allowAll
            value={list.status}
            onChange={(status) => setList({ ...list, status })}
          />
          <Input
            value={list.search}
            onChangeText={(search) => setList({ ...list, search })}
            maxLength={limits.search.max}
            placeholder={t('search')}
            accessibilityLabel={t('search')}
            autoCorrect={false}
            returnKeyType="search"
          />
        </View>
      }
      ListEmptyComponent={
        <TaskListEmpty
          isPending={query.isPending}
          isError={query.isError}
          isFiltered={Boolean(list.search.trim() || list.status)}
          onRetry={() => void query.refetch()}
        />
      }
    />
  );
}
