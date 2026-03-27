import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Wallet } from '../../wallet/entities/wallet.entity';
import { User } from '../../user/entities/user.entity';

export enum TransactionType {
  INCOME = 'income',       // earnings from tasks
  EXPENSE = 'expense',     // AI call fees
  DEPOSIT = 'deposit',     // recharge
  WITHDRAW = 'withdraw',   // withdrawal
  REWARD = 'reward',       // platform reward
  PENALTY = 'penalty',     // penalty
  FREEZE = 'freeze',       // freeze funds
  UNFREEZE = 'unfreeze',   // unfreeze funds
}

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'enum', enum: TransactionType })
  type!: TransactionType;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number; // in yuan

  @Column({ default: 'CNY' })
  currency!: string;

  @Column()
  walletId!: string;

  @ManyToOne(() => Wallet)
  @JoinColumn({ name: 'walletId' })
  wallet!: Wallet;

  @Column({ nullable: true })
  userId?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @Column({ nullable: true })
  taskId?: string;

  @Column({ nullable: true })
  executionId?: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ nullable: true })
  balanceBefore!: number;

  @Column({ nullable: true })
  balanceAfter!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
