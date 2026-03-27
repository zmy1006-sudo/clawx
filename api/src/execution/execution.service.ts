import { Injectable } from '@nestjs/common';

export enum ExecutionStatus {
  QUEUED = 'queued',
  RUNNING = 'running',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
}

export interface Execution {
  id: string;
  taskId: string;
  userId: string;
  agentId?: string;
  status: ExecutionStatus;
  input?: string;
  output?: string;
  error?: string;
  cost: number;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
}

@Injectable()
export class ExecutionService {
  private readonly executions = new Map<string, Execution>();

  create(data: { taskId: string; userId: string; agentId?: string; input?: string }): Execution {
    const exec: Execution = {
      id: `exec-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      taskId: data.taskId,
      userId: data.userId,
      agentId: data.agentId,
      status: ExecutionStatus.QUEUED,
      input: data.input,
      cost: 0,
      createdAt: new Date(),
    };
    this.executions.set(exec.id, exec);
    return exec;
  }

  update(id: string, updates: Partial<Pick<Execution, 'status' | 'output' | 'error' | 'cost' | 'startedAt' | 'completedAt'>>): Execution | undefined {
    const exec = this.executions.get(id);
    if (!exec) return undefined;
    Object.assign(exec, updates);
    return exec;
  }

  findById(id: string): Execution | undefined { return this.executions.get(id); }
  findByTaskId(taskId: string): Execution | undefined {
    return Array.from(this.executions.values()).find(e => e.taskId === taskId);
  }
}
