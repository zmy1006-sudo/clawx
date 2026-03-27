import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./auth/auth.module";
import { UserModule } from "./user/user.module";
import { WalletModule } from "./wallet/wallet.module";
import { TaskModule } from "./task/task.module";
import { AgentModule } from "./agent/agent.module";
import { ProcessorModule } from "./execution/processor.module";
import { AiModule } from "./ai/ai.module";
import { QueueModule } from "./common/queue/queue.module";
import configuration from "./config/configuration";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    QueueModule,
    AuthModule,
    UserModule,
    WalletModule,
    TaskModule,
    AgentModule,
    ProcessorModule,
    AiModule,
  ],
})
export class AppModule {}
