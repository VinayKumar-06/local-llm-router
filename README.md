# Local LLM Router

Preview which Ollama model a prompt will use before spending time on inference. See the selected tier, model tag and reason without a second model call.

[![TypeScript](https://img.shields.io/badge/TypeScript-0284c7?style=flat-square)](#install) [![Ollama](https://img.shields.io/badge/Ollama-1e293b?style=flat-square)](https://github.com/VinayKumar-06/local-llm-router) [![MIT license](https://img.shields.io/badge/license-MIT-166534?style=flat-square)](LICENSE)

![Prompt to Routing rules to Ollama model](docs/workflow.svg)

### Test the decision before running a model

[Build the CLI](#install), then try these from the repository root. The `route` command works without a running Ollama server.

| Command | Tier | Why |
| --- | --- | --- |
| `npm start -- route "Hello"` | fast | Short, with no matching keywords |
| `npm start -- route "Explain why ice floats"` | reasoning | Matches “explain why” |
| `npm start -- route "Compare this function"` | code | A code marker takes priority over “compare” |

The defaults map fast and code to the same model. Tiers express policy, and the relative cost is a configurable estimate based on output tokens. The router does not measure prices or guarantee answer quality.

> [!NOTE]
> Only `chat` sends a prompt to the configured Ollama host. Check `OLLAMA_HOST` before entering private content.

[![CI](https://github.com/VinayKumar-06/local-llm-router/actions/workflows/ci.yml/badge.svg)](https://github.com/VinayKumar-06/local-llm-router/actions/workflows/ci.yml)

## How routing works

Code markers win first. Otherwise, reasoning phrases or a prompt longer than 600 characters select the reasoning tier by default. Everything else goes to fast.

| Tier      | Default model         | Use case                                   |
|-----------|------------------------|---------------------------------------------|
| fast      | `qwen2.5-coder:1.5b`  | Short, simple prompts — quick Q&A, autocomplete |
| code      | `qwen2.5-coder:1.5b`  | Prompts with code, stack traces, dev tasks |
| reasoning | `deepseek-r1:14b`     | Long or multi-step prompts needing deeper reasoning |

Every tier and its model tag is configurable — see [Configuration](#configuration).

## Install

Use Node.js 22 and npm. Build from the checked-in lockfile.

```sh
git clone https://github.com/VinayKumar-06/local-llm-router.git
cd local-llm-router
npm ci
npm run build
npm start -- route "Hello"
```

For generation, start Ollama, pull the model shown by `route`, then run `npm start -- chat "Hello"`. To enable the standalone `llm-router` command in the examples below, run `npm link` from the built project. Otherwise substitute `npm start --` for `llm-router`.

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
import { route, complete } from "./dist/index.js";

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

## Get involved

[Contributing](CONTRIBUTING.md) · [Report sensitive issues](SECURITY.md) · [Open issues](https://github.com/VinayKumar-06/local-llm-router/issues)
