import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common";
import { InMemoryQueue } from "../common/queue/in-memory-queue";
import { TaskStatus } from "./entities/task-status";

export interface TaskInput {
  [key: string]: unknown;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  type: string;
  input_data: TaskInput;
  output_schema?: Record<string, unknown>;
  budget: number;
  actualCost?: number;
  status: TaskStatus;
  result?: unknown;
  score?: { accuracy: number; completeness: number; format_correctness: number; passed: boolean; feedback: string };
  executionId?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface TaskListQuery {
  page?: number;
  pageSize?: number;
  status?: TaskStatus;
  type?: string;
}

@Injectable()
export class TaskService {
  private readonly tasks = new Map<string, Task>();

  constructor(private readonly inMemoryQueue: InMemoryQueue) {}

  async createTask(data: {
    userId: string;
    title: string;
    type: string;
    input_data: TaskInput;
    budget: number;
  }): Promise<Task> {
    const task: Task = {
      id: this.generateId(),
      userId: data.userId,
      title: data.title,
      type: data.type,
      input_data: data.input_data,
      budget: data.budget,
      status: TaskStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.tasks.set(task.id, task);

    await this.inMemoryQueue.add("process", {
      taskId: task.id,
      userId: task.userId,
      type: task.type,
      input_data: task.input_data,
      budget: task.budget,
    });

    console.log(`[TaskService] Created task ${task.id}, type=${task.type}, budget=${task.budget}, queued`);
    return task;
  }

  cancelTask(taskId: string, userId: string): Task {
    const task = this.tasks.get(taskId);
    if (!task) throw new NotFoundException(`任务 ${taskId} 不存在`);
    if (task.userId !== userId) throw new BadRequestException("无权取消此任务");
    if (task.status !== TaskStatus.PENDING) {
      throw new BadRequestException("只能取消待处理状态的任务");
    }
    task.status = TaskStatus.CANCELLED;
    task.updatedAt = new Date();
    console.log(`[TaskService] Cancelled task ${taskId}`);
    return task;
  }

  listTasks(userId: string, query: TaskListQuery): { tasks: Task[]; total: number; page: number; pageSize: number } {
    const page = query.page || 1;
    const pageSize = query.pageSize || 20;

    let filtered = Array.from(this.tasks.values()).filter(t => t.userId === userId);
    if (query.status) filtered = filtered.filter(t => t.status === query.status);
    if (query.type) filtered = filtered.filter(t => t.type === query.type);

    filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const total = filtered.length;
    const tasks = filtered.slice((page - 1) * pageSize, page * pageSize);
    return { tasks, total, page, pageSize };
  }

  getTask(taskId: string, userId: string): Task {
    const task = this.tasks.get(taskId);
    if (!task) throw new NotFoundException(`任务 ${taskId} 不存在`);
    if (task.userId !== userId) throw new BadRequestException("无权查看此任务");
    return task;
  }

  getResult(taskId: string, userId: string): { result: unknown; score: unknown; passed: boolean } {
    const task = this.getTask(taskId, userId);
    if (!task.result) throw new NotFoundException("任务尚未完成，结果不可用");
    return {
      result: task.result,
      score: task.score,
      passed: task.score ? task.score.passed : false,
    };
  }

  updateTask(taskId: string, updates: Partial<Pick<Task, "status" | "result" | "actualCost" | "executionId" | "score">>): Task | undefined {
    const task = this.tasks.get(taskId);
    if (!task) return undefined;
    Object.assign(task, updates);
    task.updatedAt = new Date();
    if (updates.status === TaskStatus.COMPLETED || updates.status === TaskStatus.FAILED) {
      task.completedAt = new Date();
    }
    return task;
  }

  private generateId(): string {
    return `task-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  }
}
