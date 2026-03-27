import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Task } from '../../task/entities/task.entity';
import { Agent } from '../../agent/entities/agent.entity';
import { User } from '../../user/entities/user.entity';

export enum ExecutionStatus {
  QUEUED = 'queued',
  RUNNING = 'running',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  TIMEOUT = 'timeout',
}

@Entity('executions')
export class Execution {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'enum', enum: ExecutionStatus, default: ExecutionStatus.QUEUED })
  status!: ExecutionStatus;

  @Column({ nullable: true })
  taskId!: string;

  @ManyToOne(() => Task, (task) => task.executions)
  @JoinColumn({ name: 'taskId' })
  task!: Task;

  @Column({ nullable: true })
  agentId?: string;

  @ManyToOne(() => Agent, { nullable: true })
  @JoinColumn({ name: 'agentId' })
  agent?: Agent;

  @Column({ nullable: true })
  userId!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'text', nullable: true })
  input?: string; // task input as JSON string

  @Column({ type: 'text', nullable: true })
  output?: string; // task output as JSON string

  @Column({ type: 'text', nullable: true })
  error?: string;

  @Column({ type: 'decimal', precision: 10, scale: 4, default: 0 })
  cost!: number; // AI call cost

  @Column({ type: 'int', nullable: true })
  durationMs?: number; // execution duration

  @Column({ nullable: true })
  startedAt?: Date;

  @Column({ nullable: true })
  completedAt?: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
