/**
 * ============================================================================
 * ai-model.ts — 4EVERLAND AI RPC Model Configuration
 * ============================================================================
 *
 * Purpose: Defines the SINGLE AI model used by this application.
 *
 * CRITICAL: This app uses ONLY the 4EVERLAND AI RPC API.
 *   - Endpoint: https://ai.api.4everland.org/api/v1/chat/completions
 *   - Model: anthropic/claude-sonnet-4.6
 *   - Auth: Bearer token (FOUREVERLAND_API_KEY)
 *   - Format: OpenAI-compatible (messages array)
 *
 * There are NO other AI providers. No Anthropic SDK, no OpenAI SDK, etc.
 * All AI calls use standard fetch() to the 4EVERLAND endpoint.
 *
 * ============================================================================
 */

// =============================================================================
// AI MODEL CONFIG TYPE
// =============================================================================

/**
 * Configuration for an AI model.
 * Since we only have ONE model, this is a single object — not an array.
 */
export interface AIModelConfig {
  /** Internal identifier used in the app */
  id: string;

  /** Human-readable display name shown in the UI */
  name: string;

  /** The provider (always "4everland" for us) */
  provider: '4everland';

  /** The exact model string sent to the 4EVERLAND API */
  apiModel: string;

  /** Maximum number of output tokens the model can generate */
  maxTokens: number;

  /** How many credits each request costs */
  costPerRequest: number;

  /** Description shown in the UI */
  description: string;

  /** What this model can do well */
  capabilities: string[];

  /** Lucide icon name for UI display */
  icon: string;
}

// =============================================================================
// THE SINGLE AI MODEL
// =============================================================================

/**
 * Claude Sonnet 4.6 via 4EVERLAND AI RPC.
 * This is the ONE AND ONLY model used in the entire application.
 *
 * Why this model?
 * - Excellent at code generation (full-stack apps)
 * - Strong at debugging and explanation
 * - 4EVERLAND provides reliable, fast access
 * - OpenAI-compatible API = simple integration
 */
export const AI_MODEL: AIModelConfig = {
  id: 'claude-sonnet-4.6',
  name: 'Claude Sonnet 4.6',
  provider: '4everland',
  apiModel: 'anthropic/claude-sonnet-4.6',
  maxTokens: 8192,
  costPerRequest: 3,
  description:
    "Anthropic's powerful coding model via 4EVERLAND AI RPC. Excellent at full-stack app generation, debugging, code explanation, and refactoring.",
  capabilities: [
    'code-generation',
    'debugging',
    'explanation',
    'refactoring',
    'architecture',
  ],
  icon: 'sparkles',
};

// =============================================================================
// 4EVERLAND API CONFIGURATION
// =============================================================================

/**
 * Constants for communicating with the 4EVERLAND AI RPC API.
 * These are used by the backend provider (apps/api/src/providers/foureverland.ts).
 */
export const FOUREVERLAND_CONFIG = {
  /** Base URL for all 4EVERLAND API requests */
  baseUrl: 'https://ai.api.4everland.org/api/v1',

  /** The specific endpoint for chat completions */
  chatCompletionsUrl: 'https://ai.api.4everland.org/api/v1/chat/completions',

  /**
   * Default generation parameters tuned for code generation.
   * These can be overridden per-request if needed.
   */
  defaultParams: {
    /** 0.7 = moderately creative but still focused and reliable */
    temperature: 0.7,

    /** 0.95 = consider a wide range of tokens but not the absolute fringe */
    top_p: 0.95,

    /** 8192 = maximum output for generating complete applications */
    max_tokens: 8192,

    /** 0.1 = slight penalty to reduce repetitive code patterns */
    frequency_penalty: 0.1,

    /** 0.1 = slight encouragement to introduce new patterns */
    presence_penalty: 0.1,

    /** 1.05 = gentle reduction of token repetition */
    repetition_penalty: 1.05,
  },

  /** Headers sent with every request (in addition to Authorization) */
  headers: {
    'Content-Type': 'application/json',
    'HTTP-Referer': 'https://appbuilder.dev',
    'X-Title': 'AI App Builder SaaS',
  },
} as const;

// =============================================================================
// 4EVERLAND API TYPES
// =============================================================================

/**
 * A message in the 4EVERLAND API's OpenAI-compatible format.
 * Sent as part of the "messages" array in the request body.
 */
export interface FourEverlandMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * The request body sent to 4EVERLAND's /chat/completions endpoint.
 */
export interface FourEverlandChatRequest {
  model: string;
  messages: FourEverlandMessage[];
  stream?: boolean;
  max_tokens?: number;
  temperature?: number;
  top_p?: number;
  top_k?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  repetition_penalty?: number;
  stop?: string | string[];
}

/**
 * A single choice in the 4EVERLAND API's response.
 * For non-streaming: has "message" field.
 * For streaming: has "delta" field.
 */
export interface FourEverlandChoice {
  /** Present in non-streaming responses */
  message?: {
    content: string | null;
    role: string;
  };
  /** Present in streaming responses (SSE chunks) */
  delta?: {
    content: string | null;
    role?: string;
  };
}

/**
 * The response from 4EVERLAND's /chat/completions endpoint.
 */
export interface FourEverlandChatResponse {
  id: string;
  choices: FourEverlandChoice[];
  created: number;
  model: string;
  object: 'chat.completion' | 'chat.completion.chunk';
  usage?: {
    completion_tokens: number;
    prompt_tokens: number;
    total_cost: number;
  };
}
