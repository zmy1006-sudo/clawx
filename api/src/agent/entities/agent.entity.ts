import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum AgentType {
  COORDINATOR = 'coordinator', // 协调型 - 分发任务
  EXECUTOR = 'executor',       // 执行型 - 执行具体任务
  EVALUATOR = 'evaluator',     // 评估型 - 评估结果
}

export enum AgentStatus {
  IDLE = 'idle',
  BUSY = 'busy',
  OFFLINE = 'offline',
}

@Entity('agents')
export class Agent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ type: 'enum', enum: AgentType, default: AgentType.EXECUTOR })
  type!: AgentType;

  @Column({ type: 'enum', enum: AgentStatus, default: AgentStatus.IDLE })
  status!: AgentStatus;

  @Column({ nullable: true })
  model?: string; // e.g. qwen-max, deepseek-chat

  @Column({ type: 'decimal', precision: 10, scale: 4, default: 0 })
  costPerCall!: number; // cost per AI call in yuan

  @Column({ type: 'int', default: 0 })
  totalExecutions!: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  successRate!: number; // percentage

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'jsonb', nullable: true })
  capabilities?: string[]; // what this agent can do

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
