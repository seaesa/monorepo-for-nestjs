'use client';

import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

import { PageBody, PageHeader } from '@/components/design-system/page-header';

import { TaskCreateForm } from './task-create-form';
import { TaskList } from './task-list';

export function TasksView() {
  const { t } = useTranslation('tasks');
  return (
    <>
      <PageHeader title={t('title')} />
      <PageBody>
        <TaskCreateForm />
        {/* The list reads its filters from the URL on the client, so the page is static around it. */}
        <Suspense>
          <TaskList />
        </Suspense>
      </PageBody>{' '}
    </>
  );
}
