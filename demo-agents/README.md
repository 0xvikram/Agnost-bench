# Demo Agents

These are simple benchmark targets for Agnost Bench.

## Agents

- `agent-fast`: lower latency, higher success rate
- `agent-careful`: slower latency, slightly lower success rate

Both scripts read these environment variables set by the CLI:

- `AGNOST_BENCH_AGENT`
- `AGNOST_BENCH_TASK`
- `AGNOST_BENCH_RUN_INDEX`

Each script prints JSON to stdout in the shape expected by `bench`.

## Manual run

```powershell
node demo-agents/agent-fast/index.js
node demo-agents/agent-careful/index.js
```
