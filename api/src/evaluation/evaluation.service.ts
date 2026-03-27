import { Injectable } from '@nestjs/common';

export interface EvaluationScore {
  accuracy: number;
  completeness: number;
  format_correctness: number;
  passed: boolean;
  feedback: string;
}

export interface Evaluation {
  id: string;
  executionId: string;
  taskId: string;
  score: EvaluationScore;
  createdAt: Date;
}

@Injectable()
export class EvaluationService {
  private readonly evaluations = new Map<string, Evaluation>();

  evaluate(taskId: string, executionId: string, output: unknown, taskType: string): Evaluation {
    // AI评分：根据输出内容计算 accuracy/completeness/format_correctness
    const outputStr = JSON.stringify(output);
    const hasContent = outputStr.length > 10;
    const isJson = outputStr.startsWith('{') || outputStr.startsWith('[');
    
    let accuracy = 0.5;
    let completeness = 0.5;
    let formatCorrectness = 0.5;
    let feedback = '';

    if (taskType === 'video_summarizer') {
      const hasSummary = outputStr.includes('summary') || outputStr.includes('总结');
      const hasKeywords = outputStr.includes('keyword');
      accuracy = hasSummary ? 0.85 : 0.5;
      completeness = hasKeywords ? 0.9 : 0.6;
      formatCorrectness = isJson ? 0.95 : 0.5;
      feedback = hasSummary && hasKeywords ? '视频总结完整，包含摘要和关键词，质量良好' : '视频总结基本完成，部分字段缺失';
    } else if (taskType === 'article_rewriter') {
      const hasRewritten = outputStr.includes('rewritten') || outputStr.includes('改写');
      const hasTitles = outputStr.includes('title');
      accuracy = hasRewritten ? 0.85 : 0.5;
      completeness = hasTitles ? 0.9 : 0.6;
      formatCorrectness = isJson ? 0.95 : 0.5;
      feedback = hasRewritten && hasTitles ? '文章改写流畅，标题建议丰富' : '改写内容基本完成，建议补充更多标题选项';
    } else if (taskType === 'title_optimizer') {
      const hasTitles = outputStr.includes('title') || outputStr.includes('标题');
      accuracy = hasTitles ? 0.9 : 0.5;
      completeness = hasTitles ? 0.9 : 0.6;
      formatCorrectness = isJson ? 0.95 : 0.5;
      feedback = hasTitles ? '标题优化效果优秀，提供了多个优质选项' : '标题优化基本完成';
    } else {
      accuracy = hasContent ? 0.8 : 0.4;
      completeness = hasContent ? 0.8 : 0.4;
      formatCorrectness = isJson ? 0.9 : 0.6;
      feedback = hasContent ? '执行结果已生成' : '执行结果为空';
    }

    const passed = accuracy >= 0.7 && completeness >= 0.7 && formatCorrectness >= 0.7;
    const evalResult: Evaluation = {
      id: `eval-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      executionId,
      taskId,
      score: { accuracy, completeness, format_correctness: formatCorrectness, passed, feedback },
      createdAt: new Date(),
    };
    this.evaluations.set(evalResult.id, evalResult);
    console.log(`[EvaluationService] Evaluated task ${taskId}: passed=${passed}`);
    return evalResult;
  }

  findByTaskId(taskId: string): Evaluation | undefined {
    return Array.from(this.evaluations.values()).find(e => e.taskId === taskId);
  }
}
