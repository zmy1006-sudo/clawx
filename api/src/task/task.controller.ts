import { Controller, Get, Post, Param, Body, Query, UseGuards, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IsString, IsNumber, IsObject, Min, IsOptional } from 'class-validator';
import { TaskService } from './task.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

export class CreateTaskDto {
  @IsString()
  title!: string;
  @IsString()
  type!: string; // agent slug
  @IsObject()
  input_data!: Record<string, unknown>;
  @IsNumber()
  @Min(0.01)
  budget!: number;
  @IsOptional()
  @IsObject()
  output_schema?: Record<string, unknown>;
}

export class ListTasksQuery {
  @IsOptional()
  @IsNumber()
  page?: number;
  @IsOptional()
  @IsNumber()
  pageSize?: number;
  @IsOptional()
  @IsString()
  status?: string;
  @IsOptional()
  @IsString()
  type?: string;
}

@ApiTags('Tasks')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  @ApiOperation({ summary: '创建任务' })
  async createTask(@CurrentUser() user: { id: string }, @Body() dto: CreateTaskDto) {
    const task = await this.taskService.createTask({
      userId: user.id,
      title: dto.title,
      type: dto.type,
      input_data: dto.input_data,
      budget: dto.budget,
    });
    return {
      id: task.id,
      title: task.title,
      type: task.type,
      status: task.status,
      budget: task.budget,
      createdAt: task.createdAt,
    };
  }

  @Get()
  @ApiOperation({ summary: '任务列表（分页+筛选）' })
  listTasks(@CurrentUser() user: { id: string }, @Query() query: ListTasksQuery) {
    const result = this.taskService.listTasks(user.id, {
      page: query.page,
      pageSize: query.pageSize,
      status: (query.status || undefined) as any,
      type: query.type,
    });
    return {
      tasks: result.tasks.map(t => ({
        id: t.id,
        title: t.title,
        type: t.type,
        status: t.status,
        budget: t.budget,
        actualCost: t.actualCost,
        createdAt: t.createdAt,
        completedAt: t.completedAt,
      })),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: '任务详情' })
  getTask(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    const task = this.taskService.getTask(id, user.id);
    return {
      id: task.id,
      title: task.title,
      type: task.type,
      input_data: task.input_data,
      output_schema: task.output_schema,
      budget: task.budget,
      actualCost: task.actualCost,
      status: task.status,
      result: task.result,
      score: task.score,
      executionId: task.executionId,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      completedAt: task.completedAt,
    };
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: '取消任务' })
  cancelTask(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    const task = this.taskService.cancelTask(id, user.id);
    return { success: true, id: task.id, status: task.status };
  }

  @Get(':id/result')
  @ApiOperation({ summary: '获取任务执行结果' })
  getResult(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.taskService.getResult(id, user.id);
  }
}
