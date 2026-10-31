import type { Metadata } from 'next';
import { Suspense } from 'react';

import { TaskCreateForm } from '@/features/tasks/components/task-create-form';
import { TaskList } from '@/features/tasks/components/task-list';

export const metadata: Metadata = { title: 'Tasks' };

// The list reads its filters from the URL on the client, so the page is static around it.
export default function TasksPage() {
  return (
    <div className="flex flex-col gap-8">
      <TaskCreateForm />
      <Suspense>
        <TaskList />
      </Suspense>
    </div>
  );
}
