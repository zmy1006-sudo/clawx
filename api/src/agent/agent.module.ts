import { Module } from '@nestjs/common';
import { AgentsService } from './agent.service';
import { AgentController } from './agent.controller';

@Module({
  providers: [AgentsService],
  controllers: [AgentController],
  exports: [AgentsService],
})
export class AgentModule {}
