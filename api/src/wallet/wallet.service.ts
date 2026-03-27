import { Injectable } from '@nestjs/common';
import { TransactionType } from '../transaction/entities/transaction.entity';

export interface Wallet {
  id: string;
  userId: string;
  balance: number;        // 可用余额（元）
  frozenBalance: number;  // 冻结金额（元）
  totalSpent: number;
  totalRevenue: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface WalletTransaction {
  id: string;
  walletId: string;
  userId: string;
  type: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  taskId?: string;
  executionId?: string;
  description?: string;
  createdAt: Date;
}

@Injectable()
export class WalletsService {
  private readonly wallets = new Map<string, Wallet>();
  private readonly transactions = new Map<string, WalletTransaction>();

  create(userId: string): Wallet {
    const wallet: Wallet = {
      id: this.generateId(),
      userId,
      balance: 0,
      frozenBalance: 0,
      totalSpent: 0,
      totalRevenue: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.wallets.set(wallet.id, wallet);
    console.log(`[WalletsService] Created wallet for user ${userId}: ${wallet.id}`);
    return wallet;
  }

  findByUserId(userId: string): Wallet | undefined {
    return Array.from(this.wallets.values()).find(w => w.userId === userId);
  }

  findById(id: string): Wallet | undefined {
    return this.wallets.get(id);
  }

  /**
   * 充值：余额增加，记录 transaction
   */
  deposit(userId: string, amount: number, description = '充值'): { wallet: Wallet; transaction: WalletTransaction } {
    const wallet = this.findByUserId(userId);
    if (!wallet) throw new Error(`Wallet not found for user ${userId}`);
    if (amount <= 0) throw new Error('充值金额必须大于0');

    const balanceBefore = wallet.balance;
    wallet.balance += amount;
    wallet.totalRevenue += amount;
    wallet.updatedAt = new Date();

    const tx = this.recordTransaction({
      walletId: wallet.id,
      userId,
      type: TransactionType.DEPOSIT,
      amount,
      balanceBefore,
      balanceAfter: wallet.balance,
      description,
    });

    console.log(`[WalletsService] Deposit: user=${userId}, amount=${amount}, newBalance=${wallet.balance}`);
    return { wallet, transaction: tx };
  }

  /**
   * 冻结金额：任务发布时冻结 budget
   */
  freeze(userId: string, amount: number, taskId: string): { wallet: Wallet; transaction: WalletTransaction } {
    const wallet = this.findByUserId(userId);
    if (!wallet) throw new Error(`Wallet not found for user ${userId}`);
    if (amount <= 0) throw new Error('冻结金额必须大于0');

    const balanceBefore = wallet.balance;
    wallet.balance -= amount;
    wallet.frozenBalance += amount;
    wallet.updatedAt = new Date();

    const tx = this.recordTransaction({
      walletId: wallet.id,
      userId,
      type: TransactionType.FREEZE,
      amount,
      balanceBefore,
      balanceAfter: wallet.balance,
      taskId,
      description: `冻结预算: ${taskId}`,
    });

    console.log(`[WalletsService] Freeze: user=${userId}, amount=${amount}, frozen=${wallet.frozenBalance}`);
    return { wallet, transaction: tx };
  }

  /**
   * 解冻 + 扣费：任务完成时冻结金额解冻，实际消耗扣除
   * @param actualCost 实际消耗（元）
   * @param taskId 任务ID
   */
  settle(userId: string, actualCost: number, taskId: string): { wallet: Wallet; transactions: WalletTransaction[] } {
    const wallet = this.findByUserId(userId);
    if (!wallet) throw new Error(`Wallet not found for user ${userId}`);

    const txs: WalletTransaction[] = [];

    // 解冻冻结金额
    if (wallet.frozenBalance > 0) {
      const unfreezeAmount = Math.min(wallet.frozenBalance, wallet.frozenBalance - actualCost + (wallet.frozenBalance));
      const unfreezeFinal = Math.max(0, wallet.frozenBalance - actualCost);
      wallet.frozenBalance = unfreezeFinal;
      const unfreezeTx = this.recordTransaction({
        walletId: wallet.id,
        userId,
        type: TransactionType.UNFREEZE,
        amount: wallet.frozenBalance,
        balanceBefore: wallet.balance,
        balanceAfter: wallet.balance,
        taskId,
        description: `解冻余额: ${taskId}`,
      });
      txs.push(unfreezeTx);
    }

    // 扣除实际消耗
    const balanceBefore = wallet.balance;
    wallet.balance -= actualCost;
    wallet.frozenBalance -= actualCost; // 冻结中直接扣
    if (wallet.frozenBalance < 0) wallet.frozenBalance = 0;
    wallet.totalSpent += actualCost;
    wallet.updatedAt = new Date();

    const costTx = this.recordTransaction({
      walletId: wallet.id,
      userId,
      type: TransactionType.EXPENSE,
      amount: actualCost,
      balanceBefore,
      balanceAfter: wallet.balance,
      taskId,
      description: `实际消耗: ${taskId}`,
    });
    txs.push(costTx);

    console.log(`[WalletsService] Settle: user=${userId}, actualCost=${actualCost}, newBalance=${wallet.balance}`);
    return { wallet, transactions: txs };
  }

  /**
   * 取消任务：解冻预算（不扣除）
   */
  unfreeze(userId: string, amount: number, taskId: string): { wallet: Wallet; transaction: WalletTransaction } {
    const wallet = this.findByUserId(userId);
    if (!wallet) throw new Error(`Wallet not found for user ${userId}`);

    const balanceBefore = wallet.balance;
    wallet.balance += amount;
    wallet.frozenBalance = Math.max(0, wallet.frozenBalance - amount);
    wallet.updatedAt = new Date();

    const tx = this.recordTransaction({
      walletId: wallet.id,
      userId,
      type: TransactionType.UNFREEZE,
      amount,
      balanceBefore,
      balanceAfter: wallet.balance,
      taskId,
      description: `取消任务解冻: ${taskId}`,
    });

    console.log(`[WalletsService] Unfreeze: user=${userId}, amount=${amount}, newBalance=${wallet.balance}`);
    return { wallet, transaction: tx };
  }

  getTransactions(userId: string): WalletTransaction[] {
    return Array.from(this.transactions.values())
      .filter(t => t.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  private recordTransaction(data: Omit<WalletTransaction, 'id' | 'createdAt'>): WalletTransaction {
    const tx: WalletTransaction = {
      id: this.generateId(),
      createdAt: new Date(),
      ...data,
    };
    this.transactions.set(tx.id, tx);
    return tx;
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
  }
}
