export type Tier = "fast" | "code" | "reasoning";

export interface ModelDefinition {
  /** Ollama model tag, e.g. "qwen2.5-coder:1.5b" */
  model: string;
  /** Rough relative "compute cost" per 1k tokens, used only for reporting/comparison. */
  relativeCost: number;
  /** Short human description shown in `llm-router models`. */
  description: string;
}

export type ModelRegistry = Record<Tier, ModelDefinition>;

export interface RouteDecision {
  tier: Tier;
  model: string;
  reason: string;
}

export interface CompletionResult {
  decision: RouteDecision;
  response: string;
  /** Wall-clock latency for the Ollama call, in milliseconds. */
  latencyMs: number;
  /** Tokens generated, as reported by Ollama (eval_count), if available. */
  evalCount?: number;
  /** Estimated relative cost = relativeCost * (evalCount / 1000). */
  estimatedRelativeCost?: number;
}

export interface RouterConfig {
  ollamaHost: string;
  models: ModelRegistry;
  /** Prompt char-length above which prompts are considered "long" for routing purposes. */
  longPromptThreshold: number;
}
