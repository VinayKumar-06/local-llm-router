import { defaultConfig } from "./config.js";
import { ollamaGenerate } from "./ollamaClient.js";
import { route } from "./router.js";
import type { CompletionResult, RouterConfig } from "./types.js";

export { route } from "./router.js";
export { defaultConfig } from "./config.js";
export type {
  RouteDecision,
  CompletionResult,
  RouterConfig,
  ModelDefinition,
  ModelRegistry,
  Tier,
} from "./types.js";

/**
 * Routes the prompt to the appropriate local model and runs it through Ollama,
 * returning the response plus latency/cost reporting.
 */
export async function complete(
  prompt: string,
  config: RouterConfig = defaultConfig,
): Promise<CompletionResult> {
  const decision = route(prompt, config);

  const start = performance.now();
  const result = await ollamaGenerate(config.ollamaHost, decision.model, prompt);
  const latencyMs = performance.now() - start;

  const tierConfig = config.models[decision.tier];
  const estimatedRelativeCost =
    result.eval_count !== undefined
      ? (result.eval_count / 1000) * tierConfig.relativeCost
      : undefined;

  return {
    decision,
    response: result.response,
    latencyMs,
    evalCount: result.eval_count,
    estimatedRelativeCost,
  };
}
