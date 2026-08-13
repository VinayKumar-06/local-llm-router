import "dotenv/config";
import type { RouterConfig } from "./types.js";

/**
 * Default model registry. Override any of these via environment variables
 * (see README) or by passing a custom RouterConfig into route()/complete().
 */
export const defaultConfig: RouterConfig = {
  ollamaHost: process.env.OLLAMA_HOST ?? "http://localhost:11434",
  longPromptThreshold: Number(process.env.LLM_ROUTER_LONG_PROMPT_CHARS ?? 600),
  models: {
    fast: {
      model: process.env.LLM_ROUTER_FAST_MODEL ?? "qwen2.5-coder:1.5b",
      relativeCost: 1,
      description: "Small, low-latency model for short/simple prompts and autocomplete-style tasks.",
    },
    code: {
      model: process.env.LLM_ROUTER_CODE_MODEL ?? "qwen2.5-coder:1.5b",
      relativeCost: 2,
      description: "Code-specialized model for prompts containing code, stack traces, or dev keywords.",
    },
    reasoning: {
      model: process.env.LLM_ROUTER_REASONING_MODEL ?? "deepseek-r1:14b",
      relativeCost: 8,
      description: "Larger reasoning model for long, complex, or multi-step prompts.",
    },
  },
};
