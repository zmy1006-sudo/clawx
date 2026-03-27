import { Injectable } from "@nestjs/common";
import { InjectQueue } from "@nestjs/bullmq";
import { Queue } from "bullmq";
import { InMemoryQueue } from "./in-memory-queue";

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue("task-processing") private readonly bullQueue: Queue,
    private readonly inMemoryQueue: InMemoryQueue,
  ) {}

  async add(name: string, data: Record<string, unknown>, opts?: Record<string, unknown>): Promise<{ id: string }> {
    try {
      const job = await this.bullQueue.add(name, data, opts as any);
      return { id: job.id || "bull-" + Date.now() };
    } catch (err) {
      console.warn("[QueueService] BullMQ unavailable, using in-memory queue");
      return await this.inMemoryQueue.add(name, data, opts);
    }
  }
}
