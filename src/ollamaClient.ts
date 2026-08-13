export interface OllamaGenerateResponse {
  response: string;
  eval_count?: number;
  eval_duration?: number;
}

/**
 * Calls Ollama's /api/generate endpoint for a single-turn completion.
 * Throws if the Ollama server is unreachable or returns a non-OK status.
 */
export async function ollamaGenerate(
  host: string,
  model: string,
  prompt: string,
): Promise<OllamaGenerateResponse> {
  let res: Response;
  try {
    res = await fetch(`${host}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, prompt, stream: false }),
    });
  } catch (err) {
    throw new Error(
      `Could not reach Ollama at ${host}. Is "ollama serve" running? (${(err as Error).message})`,
    );
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Ollama request failed (${res.status}): ${text || res.statusText}`);
  }

  const data = (await res.json()) as OllamaGenerateResponse;
  return data;
}
