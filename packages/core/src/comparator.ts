import type { AgentComparison, RunData } from "@agnost-bench/types";
import { summarizeAgent } from "./metrics.js";

export function compareAgents(agentAName: string, agentARuns: RunData[], agentBName: string, agentBRuns: RunData[]): AgentComparison {
  const agentA = summarizeAgent(agentAName, agentARuns);
  const agentB = summarizeAgent(agentBName, agentBRuns);

  return {
    agentA,
    agentB,
    latencyDiff: Number((agentA.averageLatency - agentB.averageLatency).toFixed(2)),
    successDiff: Number((agentA.successRate - agentB.successRate).toFixed(2)),
    p95Diff: Number((agentA.p95Latency - agentB.p95Latency).toFixed(2))
  };
}
