import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AgentsService } from './agent.service';

@ApiTags('Agents')
@Controller('agents')
export class AgentController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get()
  @ApiOperation({ summary: '获取所有自营Agent列表' })
  findAll() {
    return this.agentsService.findAll().map(a => ({
      id: a.id,
      name: a.name,
      slug: a.slug,
      model: a.model,
      capabilities: a.capabilities,
      rating: a.rating,
      status: a.status,
      costPerCall: a.costPerCall,
      description: a.description,
    }));
  }

  @Get(':id')
  @ApiOperation({ summary: '获取Agent详情' })
  findOne(@Param('id') id: string) {
    const agent = this.agentsService.findById(id) || this.agentsService.findBySlug(id);
    if (!agent) throw new NotFoundException(`Agent ${id} 不存在`);
    return {
      id: agent.id,
      name: agent.name,
      model: agent.model,
      capabilities: agent.capabilities,
      cost_model: `${agent.costPerCall} 元/次`,
      rating: agent.rating,
      total_tasks: agent.totalTasks,
      passed_tasks: agent.passedTasks,
      description: agent.description,
      input_schema: agent.inputSchema,
      output_schema: agent.outputSchema,
      status: agent.status,
    };
  }
}
