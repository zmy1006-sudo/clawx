import { Controller, Get, Post, Body, UseGuards, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';
import { WalletsService } from './wallet.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

export class DepositDto {
  @IsNumber()
  @Min(0.01)
  amount!: number;
}

@ApiTags('Wallet')
@Controller('wallet')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WalletController {
  constructor(private readonly walletsService: WalletsService) {}

  @Get()
  @ApiOperation({ summary: '获取钱包信息' })
  getWallet(@CurrentUser() user: { id: string }) {
    const wallet = this.walletsService.findByUserId(user.id);
    if (!wallet) throw new Error('钱包不存在');
    return {
      balance: wallet.balance,
      frozenBalance: wallet.frozenBalance,
      totalSpent: wallet.totalSpent,
      totalRevenue: wallet.totalRevenue,
    };
  }

  @Post('deposit')
  @HttpCode(200)
  @ApiOperation({ summary: '充值' })
  deposit(@CurrentUser() user: { id: string }, @Body() dto: DepositDto) {
    const { wallet, transaction } = this.walletsService.deposit(user.id, dto.amount);
    return {
      success: true,
      balance: wallet.balance,
      transaction: {
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount,
        balanceAfter: transaction.balanceAfter,
        createdAt: transaction.createdAt,
      },
    };
  }

  @Get('transactions')
  @ApiOperation({ summary: '获取交易记录' })
  getTransactions(@CurrentUser() user: { id: string }) {
    const txs = this.walletsService.getTransactions(user.id);
    return { transactions: txs.map(t => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      balanceBefore: t.balanceBefore,
      balanceAfter: t.balanceAfter,
      description: t.description,
      taskId: t.taskId,
      createdAt: t.createdAt,
    })) };
  }
}
