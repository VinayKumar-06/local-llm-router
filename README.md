# local-llm-router

Rule-based router for local [Ollama](https://ollama.com) models. Send it a prompt, it picks the
cheapest model that can handle it, runs it, and tells you exactly what it chose, why, and how much
it cost in latency and tokens — all without an extra "judge" model call.

[![CI](https://github.com/VinayKumar-06/local-llm-router/actions/workflows/ci.yml/badge.svg)](https://github.com/VinayKumar-06/local-llm-router/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Why

Running everything through your biggest local model wastes time and RAM. Running everything
through your smallest model gives bad answers on hard prompts. This router uses fast, transparent
heuristics — prompt length, code markers, reasoning keywords — to route each prompt to the right
tier, so you get fast responses on easy prompts and full reasoning power only when it's needed.

## How routing works

```
prompt
  │
  ├─ contains code markers (```, function, traceback, stack trace, ...) ──▶ code tier
  │
  ├─ contains reasoning keywords (analyze, compare, step-by-step, ...)
  │  or prompt is longer than the configured threshold ─────────────────▶ reasoning tier
  │
  └─ otherwise ───────────────────────────────────────────────────────────▶ fast tier
```

| Tier      | Default model         | Use case                                   |
|-----------|------------------------|---------------------------------------------|
| fast      | `qwen2.5-coder:1.5b`  | Short, simple prompts — quick Q&A, autocomplete |
| code      | `qwen2.5-coder:1.5b`  | Prompts with code, stack traces, dev tasks |
| reasoning | `deepseek-r1:14b`     | Long or multi-step prompts needing deeper reasoning |

Every tier and its model tag is configurable — see [Configuration](#configuration).

## Install

```bash
npm install -g local-llm-router
```

Or run it inside this repo without installing globally:

```bash
npm install
npm run build
npm start -- chat "explain how TCP handshakes work"
```

Requires a running Ollama server (`ollama serve`) with the configured model tags pulled locally.

## Usage

### CLI

```bash
# Route + run a prompt
llm-router chat "What's the capital of France?"

# See which model a prompt would route to, without calling Ollama
llm-router route "Refactor this function:\n\`\`\`js\nfoo();\n\`\`\`"

# List configured model tiers
llm-router models
```

Example output:

```
✔ Responded using qwen2.5-coder:1.5b (fast tier)

Paris.

reason: Prompt is short and does not match code or reasoning heuristics.
latency: 412ms | tokens: 6 | est. relative cost: 0.01
```

### As a library

```ts
import { route, complete } from "local-llm-router";

// Routing decision only, no API call
const decision = route("Compare REST and GraphQL trade-offs");
console.log(decision.tier, decision.model, decision.reason);

// Full round trip through Ollama
const result = await complete("Compare REST and GraphQL trade-offs");
console.log(result.response, result.latencyMs, result.estimatedRelativeCost);
```

## Configuration

Copy `.env.example` to `.env` and adjust as needed:

```bash
cp .env.example .env
```

| Variable                        | Default                     | Description                                  |
|----------------------------------|------------------------------|-----------------------------------------------|
| `OLLAMA_HOST`                    | `http://localhost:11434`    | Base URL of your Ollama server                |
| `LLM_ROUTER_FAST_MODEL`          | `qwen2.5-coder:1.5b`        | Model tag for the fast tier                   |
| `LLM_ROUTER_CODE_MODEL`          | `qwen2.5-coder:1.5b`        | Model tag for the code tier                   |
| `LLM_ROUTER_REASONING_MODEL`     | `deepseek-r1:14b`           | Model tag for the reasoning tier              |
| `LLM_ROUTER_LONG_PROMPT_CHARS`   | `600`                        | Char length above which prompts go to reasoning |

You can also pass a custom `RouterConfig` object directly to `route()`/`complete()` when using the
library — see `src/types.ts`.

## Development

```bash
npm install
npm run dev -- chat "hello"   # run CLI from source via tsx
npm run lint
npm test
npm run build
```

CI runs lint, build, and tests on every push and PR via GitHub Actions (`.github/workflows/ci.yml`).

## Project structure

```
src/
├── cli.ts            # CLI commands (chat, route, models)
├── index.ts           # Library entry point (route, complete)
├── router.ts           # Rule-based routing logic
├── ollamaClient.ts      # Thin wrapper around Ollama's /api/generate
├── config.ts             # Default model registry + thresholds
└── types.ts                # Shared TypeScript types
tests/
├── router.test.ts    # Routing heuristics
└── complete.test.ts   # complete() with mocked Ollama responses
```

## Roadmap

- [ ] `/api/chat` support for multi-turn conversations
- [ ] Streaming responses in the CLI
- [ ] Pluggable routing strategies (e.g. embedding-similarity based)
- [ ] Optional OpenAI-compatible HTTP gateway mode

## License

MIT — see [LICENSE](LICENSE).
