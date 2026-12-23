import type { Metadata } from 'next';

import { TaskOverview } from '@/features/tasks/components/task-overview';
import { getServerT } from '@/lib/locale';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT();
  return { title: t('overview.title', { ns: 'tasks' }) };
}

export default function OverviewPage() {
  return <TaskOverview />;
}
