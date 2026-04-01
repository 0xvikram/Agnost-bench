import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import type { BenchmarkAgentConfig, BenchmarkConfig, BenchmarkExecutionResult, RunData } from "@agnost-bench/types";

function parseJsonResult(stdout: string): BenchmarkExecutionResult | undefined {
  const trimmed = stdout.trim();
  if (!trimmed) {
    return undefined;
  }

  try {
    const parsed = JSON.parse(trimmed) as Partial<BenchmarkExecutionResult>;
    return {
      success: parsed.success ?? true,
      steps: Array.isArray(parsed.steps) ? parsed.steps : [],
      ...(typeof parsed.output === "string" ? { output: parsed.output } : {})
    };
  } catch {
    return undefined;
  }
}

export async function loadBenchmarkConfig(configPath = "agnost-bench.config.json"): Promise<BenchmarkConfig> {
  const absolutePath = resolve(process.cwd(), configPath);
  const content = await readFile(absolutePath, "utf8");
  return JSON.parse(content) as BenchmarkConfig;
}

export async function executeBenchmarkRun(
  agent: string,
  task: string,
  runIndex: number,
  config: BenchmarkAgentConfig
): Promise<RunData> {
  const startedAt = Date.now();

  const result = await new Promise<{ code: number | null; stdout: string; stderr: string }>((resolvePromise, rejectPromise) => {
    const child = spawn(config.command, config.args ?? [], {
      cwd: config.cwd ? resolve(process.cwd(), config.cwd) : process.cwd(),
      env: {
        ...process.env,
        ...config.env,
        AGNOST_BENCH_AGENT: agent,
        AGNOST_BENCH_TASK: task,
        AGNOST_BENCH_RUN_INDEX: String(runIndex)
      },
      stdio: ["ignore", "pipe", "pipe"]
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });

    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });

    child.on("error", rejectPromise);
    child.on("close", (code) => resolvePromise({ code, stdout, stderr }));
  });

  const endedAt = Date.now();
  const structured = parseJsonResult(result.stdout);

  const fallbackOutput = result.stderr.trim() || result.stdout.trim();

  return {
    id: randomUUID(),
    agent,
    task,
    latency: endedAt - startedAt,
    success: structured?.success ?? result.code === 0,
    steps: structured?.steps ?? [],
    timestamp: endedAt,
    ...(structured?.output
      ? { output: structured.output }
      : fallbackOutput
        ? { output: fallbackOutput }
        : {})
  };
}
