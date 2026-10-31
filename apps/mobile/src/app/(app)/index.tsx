import { Link, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/components/design-system/text';
import { Button } from '@/components/ui/button';
import { TaskList } from '@/features/tasks/components/task-list';
import { routes } from '@/lib/routes';

function HeaderActions() {
  const { t } = useTranslation();
  return (
    <View className="flex-row gap-1">
      <Link href={routes.settings()} asChild>
        <Button variant="ghost" size="sm">
          <Text>{t('settings.title')}</Text>
        </Button>
      </Link>
      <Link href={routes.newTask()} asChild>
        <Button size="sm">
          <Text>{t('new', { ns: 'tasks' })}</Text>
        </Button>
      </Link>
    </View>
  );
}

export default function TasksScreen() {
  return (
    <>
      <Stack.Screen
        options={{
          headerRight: HeaderActions,
        }}
      />
      <TaskList />
    </>
  );
}
