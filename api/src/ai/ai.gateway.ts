import { Controller, Post, Body, Get, Query, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';
import { AiService } from './ai.service';

@ApiTags('AI')
@Controller('ai')
export class AiGateway {
  constructor(private readonly aiService: AiService) {}

  @Post('qwen')
  @HttpCode(200)
  @ApiOperation({ summary: '调用通义千问 (Mock mode if QWEN_API_KEY not set)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'User prompt' },
        model: { type: 'string', default: 'qwen-max' },
      },
    },
  })
  async callQwen(@Body() body: { prompt: string; model?: string }) {
    return this.aiService.callQwen(body.prompt, body.model);
  }

  @Post('deepseek')
  @HttpCode(200)
  @ApiOperation({ summary: '调用 DeepSeek (Mock mode if DEEPSEEK_API_KEY not set)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'User prompt' },
        model: { type: 'string', default: 'deepseek-chat' },
      },
    },
  })
  async callDeepSeek(@Body() body: { prompt: string; model?: string }) {
    return this.aiService.callDeepSeek(body.prompt, body.model);
  }

  @Get('models')
  @ApiOperation({ summary: '列出支持的 AI 模型' })
  listModels() {
    return {
      qwen: ['qwen-max', 'qwen-plus', 'qwen-turbo'],
      deepseek: ['deepseek-chat', 'deepseek-coder'],
    };
  }
}
