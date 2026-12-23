import { router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';

import {
  formatCoordinates,
  formatDateTime,
  useDeleteTaskMutation,
  useTaskQuery,
  useUpdateTaskMutation,
} from '@repo/client';

import { Text } from '@/components/design-system/text';
import { Button } from '@/components/ui/button';

import { TaskStatusPicker } from './task-status-picker';

export function TaskDetail({ id }: { id: string }) {
  const { t } = useTranslation('tasks');
  const task = useTaskQuery(id);
  const update = useUpdateTaskMutation(id);
  const remove = useDeleteTaskMutation();

  if (task.isLoadingError) {
    return (
      <View className="items-center gap-3 p-6">
        <Text tone="muted">{t('loadError')}</Text>
        <Button variant="outline" onPress={() => void task.refetch()}>
          <Text>{t('actions.retry', { ns: 'common' })}</Text>
        </Button>
      </View>
    );
  }
  if (!task.data) return <ActivityIndicator className="p-6" />;
  const { title, description, status, dueAt, location } = task.data;

  return (
    <View className="gap-6">
      <Stack.Screen options={{ title }} />
      {description && <Text>{description}</Text>}
      <TaskStatusPicker
        value={status}
        disabled={update.isPending}
        onChange={(next) => next && update.mutate({ status: next })}
      />
      {dueAt && (
        <Text tone="muted">
          {t('fields.dueAt')}: {formatDateTime(dueAt)}
        </Text>
      )}
      {location && (
        <Text tone="muted">
          {t('fields.location')}: {formatCoordinates(location)}
        </Text>
      )}
      <Button
        variant="destructive"
        disabled={remove.isPending}
        onPress={() => remove.mutate(id, { onSuccess: () => router.back() })}
      >
        <Text>{t('actions.delete', { ns: 'common' })}</Text>
      </Button>
    </View>
  );
}
