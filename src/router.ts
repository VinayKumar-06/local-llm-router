import { defaultConfig } from "./config.js";
import type { RouteDecision, RouterConfig } from "./types.js";

/** Keywords that signal a coding-related task. */
const CODE_KEYWORDS = [
  "```",
  "function",
  "class ",
  "def ",
  "import ",
  "traceback",
  "stack trace",
  "npm ",
  "pip ",
  "regex",
  "compile",
  "exception",
  "null pointer",
  "segfault",
  "refactor",
  "unit test",
];

/** Keywords that signal a task needing deeper multi-step reasoning. */
const REASONING_KEYWORDS = [
  "explain why",
  "analyze",
  "analyse",
  "compare",
  "trade-off",
  "tradeoff",
  "architecture",
  "prove",
  "derive",
  "step by step",
  "step-by-step",
  "design a system",
  "root cause",
  "pros and cons",
];

function containsAny(haystack: string, needles: string[]): boolean {
  return needles.some((n) => haystack.includes(n));
}

/**
 * Decide which model tier a prompt should be routed to, using simple,
 * fast, fully local heuristics (no extra model calls):
 *
 *  1. Code keywords / fenced code blocks  -> "code" tier
 *  2. Reasoning keywords OR long prompt   -> "reasoning" tier
 *  3. Otherwise                           -> "fast" tier
 */
export function route(prompt: string, config: RouterConfig = defaultConfig): RouteDecision {
  const lower = prompt.toLowerCase();

  if (containsAny(lower, CODE_KEYWORDS)) {
    return {
      tier: "code",
      model: config.models.code.model,
      reason: "Prompt contains code-related keywords or a fenced code block.",
    };
  }

  const isLong = prompt.length > config.longPromptThreshold;
  if (containsAny(lower, REASONING_KEYWORDS) || isLong) {
    return {
      tier: "reasoning",
      model: config.models.reasoning.model,
      reason: isLong
        ? `Prompt length (${prompt.length} chars) exceeds threshold (${config.longPromptThreshold}).`
        : "Prompt contains reasoning/analysis keywords.",
    };
  }

  return {
    tier: "fast",
    model: config.models.fast.model,
    reason: "Prompt is short and does not match code or reasoning heuristics.",
  };
}
