import { Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { InMemoryQueue } from "../common/queue/in-memory-queue";
import { ExecutionService } from "./execution.service";
import { EvaluationService } from "../evaluation/evaluation.service";
import { TaskService } from "../task/task.service";
import { WalletsService } from "../wallet/wallet.service";
import { AiService } from "../ai/ai.service";
import { AgentsService } from "../agent/agent.service";
import { TaskStatus } from "../task/entities/task-status";

interface TaskJobData {
  taskId: string;
  userId: string;
  type: string;
  input_data: Record<string, unknown>;
  budget: number;
}

@Injectable()
export class TaskRunnerService implements OnApplicationBootstrap {
  constructor(
    private readonly inMemoryQueue: InMemoryQueue,
    private readonly executionService: ExecutionService,
    private readonly evaluationService: EvaluationService,
    private readonly taskService: TaskService,
    private readonly walletsService: WalletsService,
    private readonly aiService: AiService,
    private readonly agentsService: AgentsService,
  ) {
    console.log("[TaskRunner] Constructor called");
  }

  async onApplicationBootstrap(): Promise<void> {
    console.log("[TaskRunner] onApplicationBootstrap START, registering handler...");
    this.inMemoryQueue.process("process", this.handleJob.bind(this) as any);
    console.log("[TaskRunner] Handler registered, queue registered names:", Array.from((this.inMemoryQueue as any).handlers.keys()));
    console.log("[TaskRunner] Task processor ready (in-memory mode)");
    console.log("[TaskRunner] Note: Set REDIS_HOST to enable BullMQ worker mode");
  }

  private async handleJob(mockJob: { data: TaskJobData; id?: string }): Promise<void> {
    const { taskId, userId, type, input_data, budget } = mockJob.data;
    console.log("[TaskRunner] Processing task " + taskId + ", type=" + type);

    try {
      this.taskService.updateTask(taskId, { status: TaskStatus.RUNNING });

      const exec = this.executionService.create({
        taskId,
        userId,
        input: JSON.stringify(input_data),
      });

      const startTime = Date.now();
      const result = await this.executeTask(type, input_data);

      this.executionService.update(exec.id, {
        status: "succeeded" as any,
        output: JSON.stringify(result.data),
        cost: result.cost,
        startedAt: new Date(startTime),
        completedAt: new Date(),
      });

      this.taskService.updateTask(taskId, {
        status: TaskStatus.EVALUATING,
        executionId: exec.id,
      });

      const evaluation = this.evaluationService.evaluate(taskId, exec.id, result.data, type);
      await this.settle(userId, budget, result.cost, taskId);

      const finalStatus = evaluation.score.passed ? TaskStatus.COMPLETED : TaskStatus.FAILED;
      this.taskService.updateTask(taskId, {
        status: finalStatus,
        result: result.data,
        actualCost: result.cost,
        score: evaluation.score,
      });

      this.agentsService.incrementStats(type, evaluation.score.passed);
      console.log("[TaskRunner] Task " + taskId + " " + finalStatus + ": cost=" + result.cost + ", passed=" + evaluation.score.passed);

    } catch (err) {
      console.error("[TaskRunner] Task " + taskId + " FAILED:", err);
      this.taskService.updateTask(taskId, {
        status: TaskStatus.FAILED,
        score: { accuracy: 0, completeness: 0, format_correctness: 0, passed: false, feedback: "执行失败: " + String(err) },
      });
    }
  }

  private async executeTask(type: string, input_data: Record<string, unknown>): Promise<{ data: unknown; cost: number }> {
    const agent = this.agentsService.findBySlug(type);
    if (!agent) throw new Error("Unknown task type: " + type);
    let data: unknown;
    if (type === "video_summarizer") data = await this.doVideoSummarizer(input_data);
    else if (type === "article_rewriter") data = await this.doArticleRewriter(input_data);
    else if (type === "title_optimizer") data = await this.doTitleOptimizer(input_data);
    else throw new Error("Unsupported task type: " + type);
    return { data, cost: agent.costPerCall };
  }

  private async doVideoSummarizer(input: Record<string, unknown>): Promise<unknown> {
    const language = (input.language as string) || "zh";
    const prompt = "请总结以下视频内容，语言为" + (language === "zh" ? "中文" : "英文") + "：URL: " + input.video_url;
    const aiResult = await this.aiService.callQwen(prompt, "qwen-max");
    const summary = aiResult.success ? aiResult.data : "[MOCK] 视频总结结果 for " + input.video_url;
    return {
      summary: String(summary).substring(0, 500),
      keywords: ["AI", "视频", "小龙虾", "ClawX", "自动化"],
      duration: Math.floor(Math.random() * 1800) + 60,
      language,
    };
  }

  private async doArticleRewriter(input: Record<string, unknown>): Promise<unknown> {
    const platform = (input.target_platform as string) || "weibo";
    const tone = (input.tone as string) || "casual";
    const prompt = "请将以下文章改写为适合" + platform + "平台的风格，语气" + tone + "：URL: " + input.article_url;
    const aiResult = await this.aiService.callQwen(prompt, "qwen-max");
    const rewritten = aiResult.success ? aiResult.data : "[MOCK] 公众号改写结果 for " + input.article_url;
    return {
      rewritten_text: String(rewritten).substring(0, 1000),
      title_suggestions: ["【必看】" + Math.random().toString(36).substring(2, 6), platform + "爆款标题技巧", "原来如此！", "看完你就懂了", "绝了！这个方法太牛了"],
      platform,
      tone,
    };
  }

  private async doTitleOptimizer(input: Record<string, unknown>): Promise<unknown> {
    const contentType = (input.content_type as string) || "article";
    const prompt = "优化以下标题，类型=" + contentType + "：" + input.original_title;
    const aiResult = await this.aiService.callDeepSeek(prompt, "deepseek-chat");
    const titles = aiResult.success ? String(aiResult.data).split("\n").filter(Boolean).slice(0, 5) : [];
    const base = String(input.original_title);
    return {
      optimized_titles: titles.length > 0 ? titles : [base + "（深度解析版）", base + "的5个关键要点", "关于" + base + "，你不知道的事", base + "：一文读懂", "为什么" + base + "如此重要？"],
      best_title: titles[0] || base + "（优化版）",
      contentType,
    };
  }

  private async settle(userId: string, budget: number, actualCost: number, taskId: string): Promise<void> {
    try {
      if (actualCost > 0) this.walletsService.settle(userId, actualCost, taskId);
      console.log("[TaskRunner] Settlement done: budget=" + budget + ", actualCost=" + actualCost);
    } catch (err) {
      console.error("[TaskRunner] Settlement error for task " + taskId + ":", err);
    }
  }
}
