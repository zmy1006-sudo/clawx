import { Module } from "@nestjs/common";
import { ExecutionService } from "./execution.service";
import { EvaluationService } from "../evaluation/evaluation.service";

@Module({
  providers: [ExecutionService, EvaluationService],
  exports: [ExecutionService, EvaluationService],
})
export class ExecutionModule {}
