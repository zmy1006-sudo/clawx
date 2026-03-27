import { Injectable } from '@nestjs/common';

export interface Agent {
  id: string;
  name: string;
  slug: string;
  model: string;
  provider: 'qwen' | 'deepseek';
  capabilities: string[];
  costPerCall: number;
  rating: number;
  totalTasks: number;
  passedTasks: number;
  description: string;
  inputSchema: Record<string, unknown>;
  outputSchema: Record<string, unknown>;
  status: 'idle' | 'busy';
}

@Injectable()
export class AgentsService {
  private readonly agents: Agent[] = [
    {
      id: 'agent-video_summarizer',
      name: '视频总结助手',
      slug: 'video_summarizer',
      model: 'qwen-max',
      provider: 'qwen',
      capabilities: ['video_summary', 'video_transcription', 'keyword_extraction'],
      costPerCall: 0.5,
      rating: 4.8,
      totalTasks: 1240,
      passedTasks: 1189,
      description: '输入视频URL，自动总结视频内容，提取关键词',
      inputSchema: { type: 'object', properties: { video_url: { type: 'string' }, language: { type: 'string', enum: ['zh', 'en'], default: 'zh' } }, required: ['video_url'] },
      outputSchema: { type: 'object', properties: { summary: { type: 'string' }, keywords: { type: 'array', items: { type: 'string' } }, duration: { type: 'number' } } },
      status: 'idle',
    },
    {
      id: 'agent-article_rewriter',
      name: '公众号改写助手',
      slug: 'article_rewriter',
      model: 'qwen-max',
      provider: 'qwen',
      capabilities: ['article_rewrite', 'content_adaptation', 'style_transfer'],
      costPerCall: 0.3,
      rating: 4.6,
      totalTasks: 890,
      passedTasks: 845,
      description: '输入公众号文章，改写为其他平台风格',
      inputSchema: { type: 'object', properties: { article_url: { type: 'string' }, target_platform: { type: 'string', enum: ['weibo', 'zhihu', 'xiaohongshu', 'toutiao'] } }, required: ['article_url'] },
      outputSchema: { type: 'object', properties: { rewritten_text: { type: 'string' }, title_suggestions: { type: 'array', items: { type: 'string' } } } },
      status: 'idle',
    },
    {
      id: 'agent-title_optimizer',
      name: '标题优化助手',
      slug: 'title_optimizer',
      model: 'deepseek-chat',
      provider: 'deepseek',
      capabilities: ['title_optimization', 'clickbait_detection', 'seo_optimization'],
      costPerCall: 0.1,
      rating: 4.9,
      totalTasks: 2100,
      passedTasks: 2050,
      description: '输入原始标题，生成5个优化标题选项',
      inputSchema: { type: 'object', properties: { original_title: { type: 'string' }, content_type: { type: 'string', enum: ['article', 'video', 'product', 'news'] } }, required: ['original_title'] },
      outputSchema: { type: 'object', properties: { optimized_titles: { type: 'array', items: { type: 'string' } } } },
      status: 'idle',
    },
  ];

  findAll(): Agent[] { return this.agents; }
  findById(id: string): Agent | undefined { return this.agents.find(a => a.id === id); }
  findBySlug(slug: string): Agent | undefined { return this.agents.find(a => a.slug === slug); }
  incrementStats(slug: string, passed: boolean): void {
    const agent = this.agents.find(a => a.slug === slug);
    if (agent) { agent.totalTasks++; if (passed) agent.passedTasks++; }
  }
}
