#!/usr/bin/env node
import { Command } from "commander";
import { compareAgents, filterRunsByAgent, readRuns, summarizeAgent, appendRun } from "@agnost-bench/core";
import { trackRunWithAgnost } from "@agnost-bench/agnost";
import { startDashboardServer } from "@agnost-bench/dashboard/server";
import { executeBenchmarkRun, loadBenchmarkConfig } from "./bench.js";
import { printComparison, printRun, printSummary } from "./format.js";

async function logRun(run: Parameters<typeof appendRun>[0]): Promise<void> {
  await trackRunWithAgnost(run);
  await appendRun(run);
}

const program = new Command();

program
  .name("agnost-bench")
  .description("Benchmark, compare, and visualize AI agents with Agnost observability.")
  .version("0.1.0");

program
  .command("compare")
  .requiredOption("--agent-a <name>")
  .requiredOption("--agent-b <name>")
  .action(async (options: { agentA: string; agentB: string }) => {
    const runs = await readRuns();
    const agentARuns = filterRunsByAgent(runs, options.agentA);
    const agentBRuns = filterRunsByAgent(runs, options.agentB);
    const comparison = compareAgents(options.agentA, agentARuns, options.agentB, agentBRuns);
    printComparison(comparison);
  });

program
  .command("report")
  .option("--agent <name>")
  .action(async (options: { agent?: string }) => {
    const runs = await readRuns();
    if (options.agent) {
      printSummary(summarizeAgent(options.agent, filterRunsByAgent(runs, options.agent)));
      return;
    }

    const agents = [...new Set(runs.map((run) => run.agent))];
    for (const agent of agents) {
      printSummary(summarizeAgent(agent, filterRunsByAgent(runs, agent)));
      console.log("");
    }
  });

program
  .command("bench")
  .requiredOption("--agent <name>")
  .requiredOption("--task <task>")
  .option("--runs <count>", "Number of benchmark executions", "1")
  .action(async (options: { agent: string; task: string; runs: string }) => {
    const config = await loadBenchmarkConfig();
    const agentConfig = config.agents[options.agent];

    if (!agentConfig) {
      throw new Error(`No benchmark config found for agent "${options.agent}".`);
    }

    const totalRuns = Number.parseInt(options.runs, 10);

    for (let index = 0; index < totalRuns; index += 1) {
      const run = await executeBenchmarkRun(options.agent, options.task, index, agentConfig);
      await logRun(run);
      printRun(run);
    }
  });

program
  .command("serve")
  .option("--port <port>", "Dashboard server port", "4000")
  .action(async (options: { port: string }) => {
    const port = Number.parseInt(options.port, 10);
    const server = await startDashboardServer({ port });
    console.log(`Dashboard running on http://localhost:${port}`);

    const stop = async () => {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          resolve();
        });
      });
      process.exit(0);
    };

    process.on("SIGINT", () => void stop());
    process.on("SIGTERM", () => void stop());
  });

program.parseAsync(process.argv).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});

export { logRun };
