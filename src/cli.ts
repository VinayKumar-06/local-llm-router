#!/usr/bin/env node
import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import { complete } from "./index.js";
import { route } from "./router.js";
import { defaultConfig } from "./config.js";

const program = new Command();

program
  .name("llm-router")
  .description("Rule-based router for local Ollama models, with cost/latency reporting.")
  .version("0.1.0");

program
  .command("chat")
  .description("Route a prompt to the right local model and run it.")
  .argument("<prompt>", "The prompt to send")
  .action(async (prompt: string) => {
    const decision = route(prompt);
    const spinner = ora(`Routing to ${chalk.cyan(decision.model)} (${decision.tier} tier)...`).start();

    try {
      const result = await complete(prompt);
      spinner.succeed(`Responded using ${chalk.cyan(result.decision.model)} (${result.decision.tier} tier)`);
      console.log();
      console.log(result.response.trim());
      console.log();
      console.log(chalk.dim(`reason: ${result.decision.reason}`));
      console.log(
        chalk.dim(
          `latency: ${result.latencyMs.toFixed(0)}ms` +
            (result.evalCount !== undefined ? ` | tokens: ${result.evalCount}` : "") +
            (result.estimatedRelativeCost !== undefined
              ? ` | est. relative cost: ${result.estimatedRelativeCost.toFixed(2)}`
              : ""),
        ),
      );
    } catch (err) {
      spinner.fail("Request failed");
      console.error(chalk.red((err as Error).message));
      process.exitCode = 1;
    }
  });

program
  .command("route")
  .description("Show which model a prompt would be routed to, without calling Ollama.")
  .argument("<prompt>", "The prompt to evaluate")
  .action((prompt: string) => {
    const decision = route(prompt);
    console.log(`${chalk.bold("tier:")}   ${decision.tier}`);
    console.log(`${chalk.bold("model:")}  ${decision.model}`);
    console.log(`${chalk.bold("reason:")} ${decision.reason}`);
  });

program
  .command("models")
  .description("List the configured model tiers.")
  .action(() => {
    for (const [tier, def] of Object.entries(defaultConfig.models)) {
      console.log(`${chalk.bold(tier)} -> ${chalk.cyan(def.model)}`);
      console.log(`  ${def.description}`);
      console.log(`  relative cost/1k tokens: ${def.relativeCost}`);
      console.log();
    }
  });

program.parseAsync(process.argv);
