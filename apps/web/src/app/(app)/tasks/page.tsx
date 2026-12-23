import type { Metadata } from 'next';

import { TasksView } from '@/features/tasks/components/tasks-view';
import { getServerT } from '@/lib/locale';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT();
  return { title: t('title', { ns: 'tasks' }) };
}

export default function TasksPage() {
  return <TasksView />;
}
