import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { ExecutionService } from './execution.service';
import { EvaluationService } from '../evaluation/evaluation.service';
import { TaskStatus } from '../task/entities/task-status';
import { TaskService } from '../task/task.service';
import { WalletsService } from '../wallet/wallet.service';
import { AiService } from '../ai/ai.service';
import { AgentsService } from '../agent/agent.service';

interface TaskJobData {
  taskId: string;
  userId: string;
  type: string;
  input_data: Record<string, unknown>;
  budget: number;
}

@Injectable()
@Processor('task-processing')
export class TaskProcessor extends WorkerHost {
  constructor(
    private readonly executionService: ExecutionService,
    private readonly evaluationService: EvaluationService,
    private readonly taskService: TaskService,
    private readonly walletsService: WalletsService,
    private readonly aiService: AiService,
    private readonly agentsService: AgentsService,
  ) {
    super();
  }

  async process(job: Job<TaskJobData>): Promise<void> {
    const { taskId, userId, type, input_data, budget } = job.data;
    console.log(`[TaskProcessor] Processing job ${job.id}: taskId=${taskId}, type=${type}`);

    try {
      // 1. Update status to RUNNING
      this.taskService.updateTask(taskId, { status: TaskStatus.RUNNING });

      // 2. Create execution record
      const exec = this.executionService.create({
        taskId,
        userId,
        input: JSON.stringify(input_data),
      });
      console.log(`[TaskProcessor] Created execution ${exec.id}`);

      // 3. Execute AI task (mock or real based on type)
      const startTime = Date.now();
      const executionResult = await this.executeTask(type, input_data);
      const durationMs = Date.now() - startTime;

      // 4. Update execution as succeeded
      this.executionService.update(exec.id, {
        status: 'succeeded' as any,
        output: JSON.stringify(executionResult.data),
        cost: executionResult.cost,
        startedAt: new Date(startTime),
        completedAt: new Date(),
      });

      // 5. Update task to evaluating
      this.taskService.updateTask(taskId, {
        status: TaskStatus.EVALUATING,
        executionId: exec.id,
      });

      // 6. AI Evaluation
      const evaluation = this.evaluationService.evaluate(taskId, exec.id, executionResult.data, type);

      // 7. Settlement: 扣除实际消耗，退还冻结余额
      await this.settle(taskId, userId, budget, executionResult.cost, evaluation.score.passed);

      // 8. Final status update
      const finalStatus = evaluation.score.passed ? TaskStatus.COMPLETED : TaskStatus.FAILED;
      this.taskService.updateTask(taskId, {
        status: finalStatus,
        result: executionResult.data,
        actualCost: executionResult.cost,
        score: evaluation.score,
      });

      // 9. Update agent stats
      this.agentsService.incrementStats(type, evaluation.score.passed);

      console.log(`[TaskProcessor] Task ${taskId} ${finalStatus}: cost=${executionResult.cost}, passed=${evaluation.score.passed}`);
    } catch (error) {
      console.error(`[TaskProcessor] Task ${taskId} FAILED:`, error);
      this.taskService.updateTask(taskId, {
        status: TaskStatus.FAILED,
        score: { accuracy: 0, completeness: 0, format_correctness: 0, passed: false, feedback: `执行失败: ${error}` },
      });
    }
  }

  private async executeTask(
    type: string,
    input_data: Record<string, unknown>,
  ): Promise<{ data: unknown; cost: number }> {
    const agent = this.agentsService.findBySlug(type);
    if (!agent) {
      throw new Error(`Unknown task type: ${type}`);
    }

    // Real AI call or mock
    let result: unknown;
    let cost = agent.costPerCall;

    if (type === 'video_summarizer') {
      result = await this.doVideoSummarizer(input_data);
    } else if (type === 'article_rewriter') {
      result = await this.doArticleRewriter(input_data);
    } else if (type === 'title_optimizer') {
      result = await this.doTitleOptimizer(input_data);
    } else {
      throw new Error(`Unsupported task type: ${type}`);
    }

    return { data: result, cost };
  }

  private async doVideoSummarizer(input: Record<string, unknown>): Promise<unknown> {
    const language = (input.language as string) || 'zh';
    const prompt = `请总结以下视频内容，语言为${language === 'zh' ? '中文' : '英文'}：\nURL: ${input.video_url}`;
    const aiResult = await this.aiService.callQwen(prompt, 'qwen-max');
    const summary = aiResult.success ? aiResult.data : `[MOCK] 视频总结结果 for ${input.video_url}`;
    const keywords = ['AI', '视频', '小龙虾', 'ClawX', '自动化'];
    return {
      summary: String(summary).substring(0, 500),
      keywords,
      duration: Math.floor(Math.random() * 1800) + 60,
      language,
    };
  }

  private async doArticleRewriter(input: Record<string, unknown>): Promise<unknown> {
    const platform = (input.target_platform as string) || 'weibo';
    const tone = (input.tone as string) || 'casual';
    const prompt = `请将以下文章改写为适合${platform}平台的风格，语气${tone}：\nURL: ${input.article_url}`;
    const aiResult = await this.aiService.callQwen(prompt, 'qwen-max');
    const rewritten = aiResult.success ? aiResult.data : `[MOCK] 公众号改写结果 for ${input.article_url}`;
    return {
      rewritten_text: String(rewritten).substring(0, 1000),
      title_suggestions: [
        `【必看】${Math.random().toString(36).substring(2, 6)}`,
        `${platform}爆款标题技巧`,
        `原来如此！`,
        `看完你就懂了`,
        `绝了！这个方法太牛了`,
      ],
      platform,
      tone,
    };
  }

  private async doTitleOptimizer(input: Record<string, unknown>): Promise<unknown> {
    const contentType = (input.content_type as string) || 'article';
    const prompt = `优化以下标题，类型=${contentType}：${input.original_title}`;
    const aiResult = await this.aiService.callDeepSeek(prompt, 'deepseek-chat');
    const titles = aiResult.success
      ? String(aiResult.data).split('\n').filter(Boolean).slice(0, 5)
      : [];
    
    const base = String(input.original_title);
    return {
      optimized_titles: titles.length > 0 ? titles : [
        `${base}（深度解析版）`,
        `${base}的5个关键要点`,
        `关于${base}，你不知道的事`,
        `${base}：一文读懂`,
        `为什么${base}如此重要？`,
      ],
      best_title: titles[0] || `${base}（优化版）`,
      contentType,
    };
  }

  private async settle(taskId: string, userId: string, budget: number, actualCost: number, passed: boolean): Promise<void> {
    try {
      const unfrozen = budget - actualCost;
      // 结算：扣除实际消耗
      if (actualCost > 0) {
        this.walletsService.settle(userId, actualCost, taskId);
      }
      // 如果有余额退还（budget > actualCost），也要处理
      if (unfrozen > 0) {
        // 余额已经通过settle的unfreeze处理了
        console.log(`[TaskProcessor] Settlement done: actualCost=${actualCost}, unfrozen=${unfrozen}`);
      }
    } catch (err) {
      console.error(`[TaskProcessor] Settlement error for task ${taskId}:`, err);
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    console.log(`[TaskProcessor] Job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, err: Error) {
    console.error(`[TaskProcessor] Job ${job.id} failed:`, err.message);
  }
}
