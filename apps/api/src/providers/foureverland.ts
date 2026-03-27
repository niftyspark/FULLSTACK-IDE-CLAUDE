import {
  FOUREVERLAND_CONFIG,
  AI_MODEL,
  type FourEverlandMessage,
  type FourEverlandChatRequest,
  type FourEverlandChatResponse,
} from '@shared/lib';

export interface GenerateOptions {
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  topK?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  repetitionPenalty?: number;
  stop?: string[];
}

export class FourEverlandProvider {
  private apiKey: string;
  private apiUrl: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.apiUrl = FOUREVERLAND_CONFIG.chatCompletionsUrl;
  }

  async generate(
    messages: FourEverlandMessage[],
    options?: GenerateOptions
  ): Promise<string> {
    const body: FourEverlandChatRequest = {
      model: AI_MODEL.apiModel,
      messages,
      stream: false,
      max_tokens: options?.maxTokens ?? FOUREVERLAND_CONFIG.defaultParams.max_tokens,
      temperature: options?.temperature ?? FOUREVERLAND_CONFIG.defaultParams.temperature,
      top_p: options?.topP ?? FOUREVERLAND_CONFIG.defaultParams.top_p,
      frequency_penalty:
        options?.frequencyPenalty ?? FOUREVERLAND_CONFIG.defaultParams.frequency_penalty,
      presence_penalty:
        options?.presencePenalty ?? FOUREVERLAND_CONFIG.defaultParams.presence_penalty,
      repetition_penalty:
        options?.repetitionPenalty ?? FOUREVERLAND_CONFIG.defaultParams.repetition_penalty,
      ...(options?.stop ? { stop: options.stop } : {}),
    };

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: this.buildHeaders(),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      await this.handleError(response);
    }

    const data = (await response.json()) as FourEverlandChatResponse;
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('4EVERLAND API returned an empty response');
    }

    return content;
  }

  async generateStream(
    messages: FourEverlandMessage[],
    options?: GenerateOptions
  ): Promise<ReadableStream<string>> {
    const body: FourEverlandChatRequest = {
      model: AI_MODEL.apiModel,
      messages,
      stream: true,
      max_tokens: options?.maxTokens ?? FOUREVERLAND_CONFIG.defaultParams.max_tokens,
      temperature: options?.temperature ?? FOUREVERLAND_CONFIG.defaultParams.temperature,
      top_p: options?.topP ?? FOUREVERLAND_CONFIG.defaultParams.top_p,
      frequency_penalty:
        options?.frequencyPenalty ?? FOUREVERLAND_CONFIG.defaultParams.frequency_penalty,
      presence_penalty:
        options?.presencePenalty ?? FOUREVERLAND_CONFIG.defaultParams.presence_penalty,
      repetition_penalty:
        options?.repetitionPenalty ?? FOUREVERLAND_CONFIG.defaultParams.repetition_penalty,
      ...(options?.stop ? { stop: options.stop } : {}),
    };

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: this.buildHeaders(),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      await this.handleError(response);
    }

    if (!response.body) {
      throw new Error('4EVERLAND API returned no response body for streaming');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    return new ReadableStream<string>({
      async start(controller) {
        let buffer = '';

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              controller.close();
              break;
            }

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmedLine = line.trim();
              if (!trimmedLine) continue;

              if (trimmedLine.startsWith('data: ')) {
                const data = trimmedLine.slice(6);

                if (data === '[DONE]') {
                  controller.close();
                  return;
                }

                try {
                  const parsed = JSON.parse(data) as FourEverlandChatResponse;
                  const content = parsed.choices?.[0]?.delta?.content;

                  if (content) {
                    controller.enqueue(content);
                  }
                } catch {
                  console.warn('Failed to parse SSE data:', data);
                }
              }
            }
          }
        } catch (err) {
          controller.error(err);
        }
      },
      cancel() {
        reader.cancel();
      },
    });
  }

  private buildHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': FOUREVERLAND_CONFIG.headers['HTTP-Referer'],
      'X-Title': FOUREVERLAND_CONFIG.headers['X-Title'],
    };
  }

  private async handleError(response: Response): Promise<never> {
    let errorBody = '';
    try {
      errorBody = await response.text();
    } catch {
      errorBody = 'Could not read error response';
    }

    switch (response.status) {
      case 401:
        throw new Error(
          '4EVERLAND API key is invalid or expired. Please check your FOUREVERLAND_API_KEY.'
        );
      case 429:
        throw new Error(
          'Rate limit exceeded on 4EVERLAND API. Please wait a moment and try again.'
        );
      case 400:
        throw new Error(
          `4EVERLAND API rejected the request: ${errorBody}`
        );
      case 500:
      case 502:
      case 503:
        throw new Error(
          'The AI service is temporarily unavailable. Please try again in a few moments.'
        );
      default:
        throw new Error(
          `4EVERLAND API error (HTTP ${response.status}): ${errorBody}`
        );
    }
  }
}
