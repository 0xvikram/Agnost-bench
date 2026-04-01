export interface Step {
  name: string;
  latency: number;
  success: boolean;
}

export interface RunData {
  id: string;
  agent: string;
  task: string;
  latency: number;
  success: boolean;
  steps: Step[];
  timestamp: number;
  output?: string;
}

export interface StepAggregate {
  runs: number;
  successes: number;
  failures: number;
  averageLatency: number;
}

export interface AgentSummary {
  agent: string;
  totalRuns: number;
  averageLatency: number;
  successRate: number;
  p95Latency: number;
  stepStats: Record<string, StepAggregate>;
}

export interface AgentComparison {
  agentA: AgentSummary;
  agentB: AgentSummary;
  latencyDiff: number;
  successDiff: number;
  p95Diff: number;
}

export interface BenchmarkAgentConfig {
  command: string;
  args?: string[];
  cwd?: string;
  env?: Record<string, string>;
}

export interface BenchmarkConfig {
  agents: Record<string, BenchmarkAgentConfig>;
}

export interface BenchmarkExecutionResult {
  success: boolean;
  steps: Step[];
  output?: string;
}
