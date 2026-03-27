import { Injectable } from '@nestjs/common';

export interface AiResponse {
  success: boolean;
  data?: unknown;
  error?: string;
  model?: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

@Injectable()
export class AiService {
  /**
   * Call Tongyi Qwen (通义千问)
   */
  async callQwen(prompt: string, model = 'qwen-max'): Promise<AiResponse> {
    const apiKey = process.env.QWEN_API_KEY;
    const baseUrl = process.env.QWEN_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';

    if (!apiKey) {
      return this.mockResponse('qwen', prompt, 'QWEN_API_KEY not configured');
    }

    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        return { success: false, error, model: 'qwen' };
      }

      const data = await response.json() as Record<string, unknown>;
      return {
        success: true,
        data: (data as { choices?: Array<{ message?: { content?: string } }> }).choices?.[0]?.message?.content,
        model: 'qwen',
        usage: {
          promptTokens: (data as { usage?: { prompt_tokens?: number } }).usage?.prompt_tokens ?? 0,
          completionTokens: (data as { usage?: { completion_tokens?: number } }).usage?.completion_tokens ?? 0,
          totalTokens: (data as { usage?: { total_tokens?: number } }).usage?.total_tokens ?? 0,
        },
      };
    } catch (err) {
      return { success: false, error: String(err), model: 'qwen' };
    }
  }

  /**
   * Call DeepSeek
   */
  async callDeepSeek(prompt: string, model = 'deepseek-chat'): Promise<AiResponse> {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    const baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';

    if (!apiKey) {
      return this.mockResponse('deepseek', prompt, 'DEEPSEEK_API_KEY not configured');
    }

    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        return { success: false, error, model: 'deepseek' };
      }

      const data = await response.json() as Record<string, unknown>;
      return {
        success: true,
        data: (data as { choices?: Array<{ message?: { content?: string } }> }).choices?.[0]?.message?.content,
        model: 'deepseek',
        usage: {
          promptTokens: (data as { usage?: { prompt_tokens?: number } }).usage?.prompt_tokens ?? 0,
          completionTokens: (data as { usage?: { completion_tokens?: number } }).usage?.completion_tokens ?? 0,
          totalTokens: (data as { usage?: { total_tokens?: number } }).usage?.total_tokens ?? 0,
        },
      };
    } catch (err) {
      return { success: false, error: String(err), model: 'deepseek' };
    }
  }

  /**
   * Mock response when API key is not configured
   */
  private mockResponse(model: string, prompt: string, reason: string): AiResponse {
    return {
      success: true,
      model,
      data: `[MOCK] This is a mock response for: "${prompt.substring(0, 50)}..." (${reason})`,
      usage: { promptTokens: 10, completionTokens: 20, totalTokens: 30 },
    };
  }
}
