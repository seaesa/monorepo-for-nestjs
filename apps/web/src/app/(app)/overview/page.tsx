import type { Metadata } from 'next';

import { TaskOverview } from '@/features/tasks/components/task-overview';

export const metadata: Metadata = { title: 'Overview' };

export default function OverviewPage() {
  return <TaskOverview />;
}
