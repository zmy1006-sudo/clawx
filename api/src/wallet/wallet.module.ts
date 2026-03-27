import { Module } from '@nestjs/common';
import { WalletsService } from './wallet.service';
import { WalletController } from './wallet.controller';

@Module({
  providers: [WalletsService],
  controllers: [WalletController],
  exports: [WalletsService],
})
export class WalletModule {}
