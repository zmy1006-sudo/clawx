import { Injectable, OnModuleDestroy } from "@nestjs/common";

type JobHandler = (job: { data: Record<string, unknown>; id?: string }) => Promise<void>;

interface QueuedJob {
  name: string;
  data: Record<string, unknown>;
  opts?: Record<string, unknown>;
  id: string;
}

@Injectable()
export class InMemoryQueue implements OnModuleDestroy {
  private handlers: Map<string, JobHandler> = new Map();
  private pendingJobs: QueuedJob[] = [];

  async add(name: string, data: Record<string, unknown>, opts?: Record<string, unknown>): Promise<{ id: string }> {
    const jobId = "job-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7);
    const job: QueuedJob = { name, data, opts: opts || {}, id: jobId };
    this.pendingJobs.push(job);
    console.log("[InMemoryQueue] Job queued: " + name + " (id=" + jobId + "), pending=" + this.pendingJobs.length);
    await this.processNext(name);
    return { id: jobId };
  }

  async process(name: string, handler: JobHandler): Promise<void> {
    this.handlers.set(name, handler);
    console.log("[InMemoryQueue] Registered processor for: " + name);
    await this.processNext(name);
  }

  private async processNext(name: string): Promise<void> {
    const handler = this.handlers.get(name);
    if (!handler) return;
    const jobIndex = this.pendingJobs.findIndex(j => j.name === name);
    if (jobIndex === -1) return;
    const [job] = this.pendingJobs.splice(jobIndex, 1);
    console.log("[InMemoryQueue] Processing job: " + job.name + " (id=" + job.id + "), remaining=" + this.pendingJobs.length);
    try {
      await handler({ data: job.data, id: job.id });
    } catch (err) {
      console.error("[InMemoryQueue] Job " + job.name + " failed:", err);
    }
    if (this.pendingJobs.some(j => j.name === name)) {
      await this.processNext(name);
    }
  }

  async onModuleDestroy(): Promise<void> {
    console.log("[InMemoryQueue] Shutting down, " + this.pendingJobs.length + " pending jobs");
  }
}
