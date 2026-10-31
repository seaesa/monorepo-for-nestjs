import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, type OnModuleInit } from '@nestjs/common';
import { collectDefaultMetrics, Counter, Gauge, Histogram, Registry } from '@prometheus-io/client';
import type { Queue } from 'bullmq';

import { QueueName } from '../queue/queues';

const JOB_STATES = ['waiting', 'delayed', 'active', 'failed'] as const;

/** Everything Prometheus scrapes for this process. */
@Injectable()
export class MetricsService implements OnModuleInit {
  readonly registry = new Registry();

  readonly httpRequests = new Counter({
    name: 'http_requests_total',
    help: 'HTTP requests handled, by route and status.',
    labelNames: ['method', 'route', 'status'] as const,
    registers: [this.registry],
  });

  readonly httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP response time in seconds, by route and status.',
    labelNames: ['method', 'route', 'status'] as const,
    // Buckets tuned for an API: p95 work is normally well under a second.
    // oxlint-disable-next-line no-magic-numbers -- histogram bucket boundaries
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
    registers: [this.registry],
  });

  constructor(
    @InjectQueue(QueueName.MAIL) private readonly mailQueue: Queue,
    @InjectQueue(QueueName.REMINDERS) private readonly remindersQueue: Queue,
  ) {}

  onModuleInit(): void {
    // Event loop lag, heap, GC and open handles — free signal for capacity planning.
    collectDefaultMetrics({ register: this.registry });
    // The worker serves no HTTP, so its health shows here: `waiting` that only grows means the
    // worker is down or behind. Every API replica reports the same numbers; aggregate with max().
    const queues = [this.mailQueue, this.remindersQueue];
    const gauge = new Gauge({
      name: 'queue_jobs',
      help: 'BullMQ jobs by queue and state.',
      labelNames: ['queue', 'state'] as const,
      async collect() {
        const counts = await Promise.all(queues.map((q) => q.getJobCounts(...JOB_STATES)));
        for (const [i, queue] of queues.entries())
          for (const state of JOB_STATES)
            this.set({ queue: queue.name, state }, counts[i]?.[state] ?? 0);
      },
    });
    this.registry.registerMetric(gauge);
  }

  get contentType(): string {
    return this.registry.contentType;
  }

  metrics(): Promise<string> {
    return this.registry.metrics();
  }
}
