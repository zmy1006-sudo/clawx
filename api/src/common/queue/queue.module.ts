import { Module, Global } from "@nestjs/common";
import { InMemoryQueue } from "./in-memory-queue";

@Global()
@Module({
  providers: [InMemoryQueue],
  exports: [InMemoryQueue],
})
export class QueueModule {}
