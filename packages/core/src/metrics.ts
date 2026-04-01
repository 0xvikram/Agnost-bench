import type { AgentSummary, RunData, StepAggregate } from "@agnost-bench/types";

function round(value: number): number {
  return Number(value.toFixed(2));
}

export function getAverageLatency(runs: RunData[]): number {
  if (runs.length === 0) {
    return 0;
  }

  const total = runs.reduce((sum, run) => sum + run.latency, 0);
  return round(total / runs.length);
}

export function getSuccessRate(runs: RunData[]): number {
  if (runs.length === 0) {
    return 0;
  }

  const successes = runs.filter((run) => run.success).length;
  return round((successes / runs.length) * 100);
}

export function getP95Latency(runs: RunData[]): number {
  if (runs.length === 0) {
    return 0;
  }

  const sorted = [...runs].sort((left, right) => left.latency - right.latency);
  const index = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1);
  return sorted[index]?.latency ?? 0;
}

export function getStepStats(runs: RunData[]): Record<string, StepAggregate> {
  const totals = new Map<string, { runs: number; successes: number; totalLatency: number }>();

  for (const run of runs) {
    for (const step of run.steps) {
      const entry = totals.get(step.name) ?? { runs: 0, successes: 0, totalLatency: 0 };
      entry.runs += 1;
      entry.totalLatency += step.latency;
      if (step.success) {
        entry.successes += 1;
      }
      totals.set(step.name, entry);
    }
  }

  return Object.fromEntries(
    [...totals.entries()].map(([name, value]) => {
      const failures = value.runs - value.successes;
      return [
        name,
        {
          runs: value.runs,
          successes: value.successes,
          failures,
          averageLatency: round(value.totalLatency / value.runs)
        }
      ];
    })
  );
}

export function summarizeAgent(agent: string, runs: RunData[]): AgentSummary {
  return {
    agent,
    totalRuns: runs.length,
    averageLatency: getAverageLatency(runs),
    successRate: getSuccessRate(runs),
    p95Latency: getP95Latency(runs),
    stepStats: getStepStats(runs)
  };
}
