'use client';

import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  Task01Icon,
  TaskAdd01Icon,
} from '@hugeicons/core-free-icons';
import { useTranslation } from 'react-i18next';

import { percentOf, useTasksRealtime, useTaskStats, weeklyTrend } from '@repo/client';
import type { TaskStats } from '@repo/contracts';

import { ListStates } from '@/components/design-system/list-states';
import { PageBody, PageHeader } from '@/components/design-system/page-header';
import { StatCard } from '@/components/design-system/stat-card';
import { TrendBadge } from '@/components/design-system/trend-badge';
import { WeekChart } from '@/components/design-system/week-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

import { RecentTasks } from './recent-tasks';

export function TaskOverview() {
  const { t } = useTranslation('tasks');
  useTasksRealtime();
  const stats = useTaskStats();
  return (
    <>
      <PageHeader title={t('overview.title')} description={t('overview.description')} />
      <PageBody>
        <ListStates
          isPending={stats.isPending}
          isError={stats.isLoadingError}
          isEmpty={false}
          onRetry={() => void stats.refetch()}
          skeleton={<Skeleton className="h-36" />}
          errorTitle={t('overview.loadError')}
          emptyTitle=""
        >
          {stats.data ? <TaskFigures stats={stats.data} /> : null}
        </ListStates>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="grid lg:col-span-2">
            {stats.data ? <CreatedPerDay days={stats.data.createdByDay} /> : null}
            {stats.isPending ? <Skeleton className="h-80" /> : null}
          </div>
          <RecentTasks />
        </div>
      </PageBody>
    </>
  );
}

function CreatedPerDay({ days }: { days: TaskStats['createdByDay'] }) {
  const { t, i18n } = useTranslation('tasks');
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{t('overview.perDay')}</CardTitle>
      </CardHeader>
      <CardContent>
        <WeekChart
          // The day names follow the language: draw the chart again when it changes.
          key={i18n.language}
          days={days}
          labels={{
            current: t('overview.lastSevenDays'),
            previous: t('overview.sevenDaysBefore'),
          }}
        />
      </CardContent>
    </Card>
  );
}

function TaskFigures({ stats }: { stats: TaskStats }) {
  const { t } = useTranslation('tasks');
  const { TODO, IN_PROGRESS, DONE } = stats.byStatus;
  const open = TODO + IN_PROGRESS;
  const donePercent = percentOf(DONE, open + DONE);
  const { thisWeek, change } = weeklyTrend(stats.createdByDay.map((day) => day.count));
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        isFeatured
        label={t('overview.created')}
        value={thisWeek}
        icon={TaskAdd01Icon}
        badge={change === null ? null : <TrendBadge change={change} />}
        note={t(change === null ? 'overview.noComparison' : 'overview.versusLastWeek')}
      />
      <StatCard
        label={t('overview.overdue')}
        value={stats.overdue}
        icon={Alert02Icon}
        tone={stats.overdue > 0 ? 'danger' : 'success'}
        note={t(stats.overdue > 0 ? 'overview.overdueNote' : 'overview.onTime')}
      />
      <StatCard
        label={t('overview.open')}
        value={open}
        icon={Task01Icon}
        tone="info"
        note={t('overview.openNote', { count: IN_PROGRESS })}
      />
      <StatCard
        label={t('overview.done')}
        value={DONE}
        icon={CheckmarkCircle02Icon}
        tone="success"
        note={t('overview.doneNote', { percent: donePercent })}
      >
        <Progress value={donePercent} aria-label={t('overview.done')} />
      </StatCard>
    </div>
  );
}
