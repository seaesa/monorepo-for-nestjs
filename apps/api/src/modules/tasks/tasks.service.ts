import { accessibleBy } from '@casl/prisma/runtime';
import { TransactionHost } from '@nestjs-cls/transactional';
import { Injectable } from '@nestjs/common';

import {
  type CreateTaskInput,
  ErrorCode,
  type ListTasksQuery,
  type RouteResult,
  type TaskStatsQuery,
  type UpdateTaskInput,
  contract,
  limits,
  taskSchema,
} from '@repo/contracts';

import type { AuthUser } from '@/common/auth';
import { defineAbilityFor } from '@/common/authorization';
import { AppException } from '@/common/exceptions';
import { pageArgs, pageMeta } from '@/common/pagination';
import { matchesEveryWord } from '@/common/search';
import type { Task as TaskRow } from '@/generated/prisma/client';
import type { PrismaTx } from '@/infra/prisma/transaction';
import { RealtimeService } from '@/infra/realtime/realtime.service';

import { TaskRemindersService } from './task-reminders.service';

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

type TaskResult = RouteResult<typeof contract.tasks.get>;

/** Access comes from the ability (`common/authorization`); a task the actor may not see is "not found". */
@Injectable()
export class TasksService {
  constructor(
    private readonly db: TransactionHost<PrismaTx>,
    private readonly reminders: TaskRemindersService,
    private readonly realtime: RealtimeService,
  ) {}

  async list(
    actor: AuthUser,
    query: Required<Pick<ListTasksQuery, 'page' | 'limit'>> & Pick<ListTasksQuery, 'status' | 'q'>,
  ): Promise<RouteResult<typeof contract.tasks.list>> {
    const where = {
      AND: [
        accessibleBy(defineAbilityFor(actor)).ofType('Task'),
        { status: query.status },
        ...matchesEveryWord(query.q),
      ],
    };
    const [rows, total] = await Promise.all([
      this.db.tx.task.findMany({ where, orderBy: { createdAt: 'desc' }, ...pageArgs(query) }),
      this.db.tx.task.count({ where }),
    ]);
    return { items: rows.map(toTask), meta: pageMeta(query, total) };
  }

  /** The figures of the overview, over the tasks the actor may see. */
  async stats(
    actor: AuthUser,
    { utcOffset }: Required<TaskStatsQuery>,
  ): Promise<RouteResult<typeof contract.tasks.stats>> {
    const visible = accessibleBy(defineAbilityFor(actor)).ofType('Task');
    const now = new Date();
    const [groups, overdue, createdByDay] = await Promise.all([
      this.db.tx.task.groupBy({ by: ['status'], where: visible, _count: true }),
      this.db.tx.task.count({
        where: { AND: [visible, { status: { not: 'DONE' }, dueAt: { lt: now } }] },
      }),
      // One indexed count per day: Prisma cannot group by a day, and raw SQL would skip the ability.
      Promise.all(
        lastDays(now, utcOffset).map(async ({ date, from, to }) => ({
          date,
          count: await this.db.tx.task.count({
            where: { AND: [visible, { createdAt: { gte: from, lt: to } }] },
          }),
        })),
      ),
    ]);
    const byStatus = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
    for (const group of groups) byStatus[group.status] = group._count;
    return { byStatus, overdue, createdByDay };
  }

  async get(actor: AuthUser, id: string): Promise<TaskResult> {
    return toTask(await this.find(actor, id, 'read'));
  }

  async create(actor: AuthUser, input: CreateTaskInput): Promise<TaskResult> {
    const row = await this.db.tx.task.create({
      data: { ownerId: actor.id, ...toColumns(input), title: input.title },
    });
    return this.changed(row);
  }

  async update(actor: AuthUser, id: string, input: UpdateTaskInput): Promise<TaskResult> {
    const previous = await this.find(actor, id, 'update');
    const row = await this.db.tx.task.update({ where: { id }, data: toColumns(input) });
    return this.changed(row, previous);
  }

  async remove(actor: AuthUser, id: string): Promise<void> {
    const { ownerId, dueAt } = await this.find(actor, id, 'delete');
    await this.db.tx.task.delete({ where: { id } });
    await this.reminders.cancel(id, dueAt);
    this.realtime.toUser(ownerId, 'task.changed', { type: 'deleted', id });
  }

  private async find(
    actor: AuthUser,
    id: string,
    action: 'read' | 'update' | 'delete',
  ): Promise<TaskRow> {
    const allowed = accessibleBy(defineAbilityFor(actor), action).ofType('Task');
    const row = await this.db.tx.task.findFirst({ where: { AND: [allowed, { id }] } });
    if (!row) throw new AppException(ErrorCode.TASK_NOT_FOUND);
    return row;
  }

  private async changed(row: TaskRow, previous?: TaskRow): Promise<TaskResult> {
    await this.reminders.sync(row, previous);
    const task = toTask(row);
    // Sockets skip the response serializer, so serialize to the wire shape here.
    this.realtime.toUser(row.ownerId, 'task.changed', {
      type: 'upserted',
      task: taskSchema.parse(task),
    });
    return task;
  }
}

/** The last `limits.statsDays` calendar days at `utcOffset`, oldest first, today last. */
function lastDays(now: Date, utcOffset: number) {
  const offset = utcOffset * MINUTE_MS;
  const today = Math.floor((now.getTime() + offset) / DAY_MS);
  return Array.from({ length: limits.statsDays }, (_, index) => {
    const start = (today - limits.statsDays + 1 + index) * DAY_MS;
    return {
      date: new Date(start).toISOString().slice(0, 'YYYY-MM-DD'.length),
      from: new Date(start - offset),
      to: new Date(start - offset + DAY_MS),
    };
  });
}

function toTask(row: TaskRow): TaskResult {
  const { latitude, longitude, ownerId: _ownerId, searchText: _searchText, ...rest } = row;
  return {
    ...rest,
    location: latitude !== null && longitude !== null ? { latitude, longitude } : null,
  };
}

/** `undefined` leaves a column untouched, `null` clears it. */
function toColumns(input: UpdateTaskInput) {
  const { location, dueAt, ...rest } = input;
  return {
    ...rest,
    ...(dueAt !== undefined && { dueAt: dueAt === null ? null : new Date(dueAt) }),
    ...(location !== undefined && {
      latitude: location?.latitude ?? null,
      longitude: location?.longitude ?? null,
    }),
  };
}
