import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity('wallets')
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @OneToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  balance!: number; // in yuan

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  frozenBalance!: number; // frozen funds (pending tasks)

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalEarnings!: number; // total earned

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalSpent!: number; // total spent on AI calls

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
