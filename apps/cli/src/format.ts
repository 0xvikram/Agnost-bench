import type { AgentComparison, AgentSummary, RunData } from "@agnost-bench/types";

function formatMs(value: number): string {
  return `${value}ms`;
}

function formatRate(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function printRun(run: RunData): void {
  console.log(`${run.agent} | ${run.task}`);
  console.log(`  success: ${run.success}`);
  console.log(`  latency: ${formatMs(run.latency)}`);
  console.log(`  steps: ${run.steps.length}`);
}

export function printSummary(summary: AgentSummary): void {
  console.log(summary.agent);
  console.log(`  total runs: ${summary.totalRuns}`);
  console.log(`  avg latency: ${formatMs(summary.averageLatency)}`);
  console.log(`  success rate: ${formatRate(summary.successRate)}`);
  console.log(`  p95 latency: ${formatMs(summary.p95Latency)}`);

  for (const [name, stats] of Object.entries(summary.stepStats)) {
    console.log(`  step ${name}: avg ${formatMs(stats.averageLatency)}, ${stats.successes}/${stats.runs} succeeded`);
  }
}

export function printComparison(comparison: AgentComparison): void {
  printSummary(comparison.agentA);
  console.log("");
  printSummary(comparison.agentB);
  console.log("");
  console.log("diff");
  console.log(`  latency: ${formatMs(comparison.latencyDiff)}`);
  console.log(`  success rate: ${formatRate(comparison.successDiff)}`);
  console.log(`  p95 latency: ${formatMs(comparison.p95Diff)}`);
}
