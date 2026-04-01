import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { AgentComparison, AgentSummary, RunData } from "@agnost-bench/types";

interface DashboardState {
  runs: RunData[];
  agents: AgentSummary[];
  error?: string;
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

function useDashboardData() {
  const [state, setState] = useState<DashboardState>({ runs: [], agents: [] });

  useEffect(() => {
    void Promise.all([
      fetch("/api/runs").then((response) => response.json() as Promise<RunData[]>),
      fetch("/api/agents").then((response) => response.json() as Promise<AgentSummary[]>)
    ]).then(([runs, agents]) => {
      setState({ runs, agents });
    }).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      setState({ runs: [], agents: [], error: message });
    });
  }, []);

  return state;
}

function useComparison(agentA?: string, agentB?: string) {
  const [comparison, setComparison] = useState<AgentComparison | null>(null);

  useEffect(() => {
    if (!agentA || !agentB) {
      setComparison(null);
      return;
    }

    void fetch(`/api/compare?agentA=${encodeURIComponent(agentA)}&agentB=${encodeURIComponent(agentB)}`)
      .then((response) => response.json() as Promise<AgentComparison>)
      .then(setComparison);
  }, [agentA, agentB]);

  return comparison;
}

function MetricCard(props: { label: string; value: string }) {
  return (
    <div className="metric-card">
      <div className="metric-label">{props.label}</div>
      <div className="metric-value">{props.value}</div>
    </div>
  );
}

export function App() {
  const { runs, agents, error } = useDashboardData();
  const [agentA, setAgentA] = useState<string>("");
  const [agentB, setAgentB] = useState<string>("");

  useEffect(() => {
    if (agents.length >= 2 && !agentA && !agentB) {
      setAgentA(agents[0]!.agent);
      setAgentB(agents[1]!.agent);
    }
  }, [agents, agentA, agentB]);

  const comparison = useComparison(agentA, agentB);

  const comparisonChartData = comparison
    ? [
        {
          metric: "Avg latency",
          [comparison.agentA.agent]: comparison.agentA.averageLatency,
          [comparison.agentB.agent]: comparison.agentB.averageLatency
        },
        {
          metric: "P95 latency",
          [comparison.agentA.agent]: comparison.agentA.p95Latency,
          [comparison.agentB.agent]: comparison.agentB.p95Latency
        },
        {
          metric: "Success rate",
          [comparison.agentA.agent]: comparison.agentA.successRate,
          [comparison.agentB.agent]: comparison.agentB.successRate
        }
      ]
    : [];

  const historyChartData = runs.map((run) => ({
    id: run.id.slice(0, 6),
    latency: run.latency,
    agent: run.agent
  }));

  const selectedRuns = runs.filter((run) => run.agent === agentA || run.agent === agentB);

  return (
    <main className="page-shell">
      {error ? (
        <section className="panel error-panel">
          <h2>Dashboard data unavailable</h2>
          <p>
            The React app could not load <code>/api</code> data. Start the backend with
            <code> node apps\cli\dist\index.js serve --port 4000</code> and keep it running while using Vite dev mode.
          </p>
          <p>{error}</p>
        </section>
      ) : null}
      <section className="hero">
        <div>
          <div className="eyebrow">Agnost Bench</div>
          <h1>Measure your agents. Compare them. Improve them.</h1>
          <p>
            Local analytics plus Agnost observability for regression checks, version benchmarking, and side-by-side
            performance analysis.
          </p>
        </div>
        <div className="hero-grid">
          <MetricCard label="Tracked runs" value={String(runs.length)} />
          <MetricCard label="Agents" value={String(agents.length)} />
          <MetricCard
            label="Best success rate"
            value={
              agents.length > 0
                ? formatPercent(Math.max(...agents.map((agent) => agent.successRate)))
                : "0.0%"
            }
          />
        </div>
      </section>

      <section className="panel controls">
        <div>
          <h2>Agent Comparison</h2>
          <p>Pick two agent versions and inspect latency, reliability, and run-level history.</p>
        </div>
        <div className="selectors">
          <label>
            Agent A
            <select value={agentA} onChange={(event) => setAgentA(event.target.value)}>
              <option value="">Select</option>
              {agents.map((agent) => (
                <option key={`a-${agent.agent}`} value={agent.agent}>
                  {agent.agent}
                </option>
              ))}
            </select>
          </label>
          <label>
            Agent B
            <select value={agentB} onChange={(event) => setAgentB(event.target.value)}>
              <option value="">Select</option>
              {agents.map((agent) => (
                <option key={`b-${agent.agent}`} value={agent.agent}>
                  {agent.agent}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {comparison ? (
        <>
          <section className="metrics-row">
            <MetricCard label="Latency diff" value={`${comparison.latencyDiff.toFixed(2)}ms`} />
            <MetricCard label="Success diff" value={`${comparison.successDiff.toFixed(2)}%`} />
            <MetricCard label="P95 diff" value={`${comparison.p95Diff.toFixed(2)}ms`} />
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>Latency and Success Comparison</h2>
              <p>Bar chart for average latency, p95 latency, and success rate.</p>
            </div>
            <div className="chart-shell">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={comparisonChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="metric" stroke="#d7d0c5" />
                  <YAxis stroke="#d7d0c5" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey={comparison.agentA.agent} fill="#f97316" radius={[10, 10, 0, 0]} />
                  <Bar dataKey={comparison.agentB.agent} fill="#0f766e" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      ) : null}

      <section className="panel">
        <div className="panel-header">
          <h2>Run History</h2>
          <p>Timeline of recent runs across selected agents.</p>
        </div>
        <div className="chart-shell">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="id" stroke="#d7d0c5" />
              <YAxis stroke="#d7d0c5" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="latency" stroke="#fde047" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2>Step Timeline</h2>
          <p>Each step execution and its latency by run.</p>
        </div>
        <div className="timeline">
          {selectedRuns.map((run) => (
            <article key={run.id} className="timeline-card">
              <div className="timeline-head">
                <strong>{run.agent}</strong>
                <span>{new Date(run.timestamp).toLocaleString()}</span>
              </div>
              <div className="timeline-task">{run.task}</div>
              <div className="step-list">
                {run.steps.map((step) => (
                  <div key={`${run.id}-${step.name}`} className="step-row">
                    <span>{step.name}</span>
                    <span>{step.latency}ms</span>
                    <span className={step.success ? "pill ok" : "pill bad"}>{step.success ? "ok" : "fail"}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2>Run History Table</h2>
          <p>Raw run records mirrored locally for analytics.</p>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Agent</th>
                <th>Task</th>
                <th>Latency</th>
                <th>Success</th>
                <th>Steps</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.id}>
                  <td>{run.agent}</td>
                  <td>{run.task}</td>
                  <td>{run.latency}ms</td>
                  <td>{run.success ? "true" : "false"}</td>
                  <td>{run.steps.length}</td>
                  <td>{new Date(run.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
