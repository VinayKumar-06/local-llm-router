import { describe, expect, it } from "vitest";
import { route } from "../src/router.js";
import { defaultConfig } from "../src/config.js";
import type { RouterConfig } from "../src/types.js";

const testConfig: RouterConfig = {
  ...defaultConfig,
  longPromptThreshold: 50,
};

describe("route", () => {
  it("routes short, plain prompts to the fast tier", () => {
    const decision = route("What's the capital of France?", testConfig);
    expect(decision.tier).toBe("fast");
    expect(decision.model).toBe(testConfig.models.fast.model);
  });

  it("routes prompts with fenced code blocks to the code tier", () => {
    const decision = route("Why does this throw?\n```js\nfoo();\n```", testConfig);
    expect(decision.tier).toBe("code");
  });

  it("routes prompts with code keywords to the code tier", () => {
    const decision = route("I'm getting a null pointer exception in my function", testConfig);
    expect(decision.tier).toBe("code");
  });

  it("routes prompts with reasoning keywords to the reasoning tier", () => {
    const decision = route("Can you analyze the trade-offs of microservices?", testConfig);
    expect(decision.tier).toBe("reasoning");
  });

  it("routes long prompts to the reasoning tier even without keywords", () => {
    const longPrompt = "tell me about cats ".repeat(10);
    expect(longPrompt.length).toBeGreaterThan(testConfig.longPromptThreshold);
    const decision = route(longPrompt, testConfig);
    expect(decision.tier).toBe("reasoning");
  });

  it("prioritizes code tier over reasoning tier when both match", () => {
    const decision = route("Analyze this function:\n```js\nfoo();\n```", testConfig);
    expect(decision.tier).toBe("code");
  });

  it("includes a human-readable reason", () => {
    const decision = route("hi", testConfig);
    expect(decision.reason.length).toBeGreaterThan(0);
  });
});
