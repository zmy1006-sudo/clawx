import { Module } from "@nestjs/common";
import { ExecutionService } from "./execution.service";
import { EvaluationService } from "../evaluation/evaluation.service";
import { TaskRunnerService } from "./task.runner";
import { TaskModule } from "../task/task.module";
import { WalletModule } from "../wallet/wallet.module";
import { AiModule } from "../ai/ai.module";
import { AgentModule } from "../agent/agent.module";

@Module({
  imports: [TaskModule, WalletModule, AiModule, AgentModule],
  providers: [ExecutionService, EvaluationService, TaskRunnerService],
  exports: [ExecutionService, EvaluationService],
})
export class ProcessorModule {}
