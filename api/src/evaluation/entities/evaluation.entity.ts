import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Execution } from '../../execution/entities/execution.entity';
import { User } from '../../user/entities/user.entity';

export enum EvaluationScore {
  VERY_BAD = 1,
  BAD = 2,
  OK = 3,
  GOOD = 4,
  VERY_GOOD = 5,
}

@Entity('evaluations')
export class Evaluation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ nullable: true })
  executionId!: string;

  @ManyToOne(() => Execution)
  @JoinColumn({ name: 'executionId' })
  execution!: Execution;

  @Column({ nullable: true })
  reviewerId!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reviewerId' })
  reviewer!: User;

  @Column({ type: 'enum', enum: EvaluationScore })
  score!: EvaluationScore;

  @Column({ type: 'text', nullable: true })
  comment?: string;

  @Column({ type: 'jsonb', nullable: true })
  dimensions?: Record<string, number>; // { accuracy: 5, speed: 4, ... }

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
