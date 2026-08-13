import { afterEach, describe, expect, it, vi } from "vitest";
import { complete } from "../src/index.js";
import { defaultConfig } from "../src/config.js";

describe("complete", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("calls Ollama with the routed model and returns cost/latency info", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        response: "Paris.",
        eval_count: 500,
        eval_duration: 123456,
      }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const result = await complete("What's the capital of France?", defaultConfig);

    expect(result.response).toBe("Paris.");
    expect(result.decision.tier).toBe("fast");
    expect(result.evalCount).toBe(500);
    expect(result.estimatedRelativeCost).toBeCloseTo(0.5 * defaultConfig.models.fast.relativeCost);
    expect(mockFetch).toHaveBeenCalledWith(
      `${defaultConfig.ollamaHost}/api/generate`,
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("throws a clear error when Ollama is unreachable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
    );

    await expect(complete("hi", defaultConfig)).rejects.toThrow(/Could not reach Ollama/);
  });

  it("throws a clear error on non-OK responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        statusText: "Not Found",
        text: async () => "model not found",
      }),
    );

    await expect(complete("hi", defaultConfig)).rejects.toThrow(/Ollama request failed/);
  });
});
