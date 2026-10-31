import { Link } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';

import { fromNow, useTaskFeed, type TaskListState } from '@repo/client';
import { limits, type Task } from '@repo/contracts';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';

import { TaskStatusPicker } from './task-status-picker';

function TaskRow({ task }: { task: Task }) {
  const { t } = useTranslation('tasks');
  return (
    <Link href={routes.task(task.id)} asChild>
      <Pressable className="border-border active:bg-accent gap-1 border-b px-6 py-3">
        <Text className={cn(task.status === 'DONE' && 'text-muted-foreground line-through')}>
          {task.title}
        </Text>
        <Text className="text-muted-foreground text-xs">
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
        <Text className="text-muted-foreground">{t('loadError')}</Text>
        <Button variant="outline" onPress={onRetry}>
          <Text>{t('common:actions.retry')}</Text>
        </Button>
      </View>
    );
  }
  return (
    <Text className="text-muted-foreground p-6 text-center">
      {t(isFiltered ? 'noMatch' : 'empty')}
    </Text>
  );
}

export function TaskList() {
  const { t } = useTranslation('tasks');
  const [list, setList] = useState<TaskListState>({ search: '' });
  const { query, tasks } = useTaskFeed(list);

  return (
    <FlatList
      className="bg-background flex-1"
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
